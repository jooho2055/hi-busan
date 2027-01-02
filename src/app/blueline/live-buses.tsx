import { DeveloperMode } from './planner-mode';
import {
	useContext,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
	type RefObject,
} from 'react';
import type { Language } from '../../data/languages';
import { BusStops } from './bus-stops';
import { drawBus } from './bus-model';
import { makeRoute, updateTrack, type Track } from './bus-motion';
import { busRoutes, type BusRoute } from '../../data/bus-routes';
import { stationText as t } from '../../data/stations';
import type { Bus } from '../api/bus-positions/positions';

type MapRef = RefObject<naver.maps.Map | null>;
// Keep the geographic anchor fixed when nearby vehicle labels would overlap.
function useLabelOffsets(mapRef: MapRef, buses: Bus[]) {
	const [offsets, setOffsets] = useState<Record<string, number>>({});

	useEffect(() => {
		const map = mapRef.current;
		if (!map || !naver.maps) return;

		function arrange() {
			if (!map || !naver.maps) return;
			const projection = map.getProjection();
			if (!projection) return;
			const points = buses.map(({ vehicle, point }) => ({
				vehicle,
				p: projection.fromCoordToOffset(new naver.maps.LatLng(...point)),
			}));
			const next: Record<string, number> = {};
			const placed: { x: number; y: number }[] = [];
			for (const { vehicle, p } of points) {
				const clear = (y: number) =>
					!placed.some(
						(q) => Math.abs(q.x - p.x) < 66 && Math.abs(q.y - y) < 16,
					) &&
					!points.some(
						(q) =>
							q.vehicle !== vehicle &&
							Math.abs(q.p.x - p.x) < 46 &&
							Math.abs(q.p.y - y) < 24,
					);
				// Move only the text. Never displace a bus off its road to avoid a collision.
				const shift = clear(p.y + 25) ? 0 : clear(p.y - 25) ? -50 : null;
				if (shift === null && placed.length) continue;
				next[vehicle] = shift ?? 0;
				placed.push({ x: p.x, y: p.y + 25 + next[vehicle] });
			}
			setOffsets(next);
		}
		arrange();
		const listener = naver.maps.Event.addListener(map, 'idle', arrange);
		return () => {
			if (naver.maps) naver.maps.Event.removeListener(listener);
		};
	}, [mapRef, buses]);
	return offsets;
}

type Route = ReturnType<typeof makeRoute>;
type BusLine = ReturnType<Route['display']> & { terminal: number };

function useBusLine(mapRef: MapRef, service: BusRoute, route: Route) {
	const [zoom, setZoom] = useState(13);
	useEffect(() => {
		const map = mapRef.current;
		if (!map || !naver.maps) return;
		const update = () => setZoom(map.getZoom());
		update();
		const listener = naver.maps.Event.addListener(map, 'zoom_changed', update);
		return () => {
			if (naver.maps) naver.maps.Event.removeListener(listener);
		};
	}, [mapRef]);
	const line = useMemo(
		() => ({
			...route.display(zoom, service.shared),
			terminal: service.stops.length,
		}),
		[zoom, route, service],
	);
	useEffect(() => {
		const map = mapRef.current;
		if (!map || !naver.maps) return;
		const path = line.points.map((point) => new naver.maps.LatLng(...point));
		const stroke = (strokeColor: string, strokeWeight: number, zIndex: number) =>
			new naver.maps.Polyline({
				map,
				path,
				strokeColor,
				strokeWeight,
				zIndex,
				clickable: false,
			});
		const casing = stroke('#ffffff', line.width + 2, 3);
		const road = stroke('#008467', line.width, 4);
		// Keep only arrows in the viewport mounted, including during bus tracking.
		const markers = new Map<number, naver.maps.Marker>();
		const arrows = line.arrows.map(({ point, angle }) => ({
			position: new naver.maps.LatLng(...point),
			angle,
		}));
		const refresh = () => {
			if (!naver.maps) return;
			const bounds = map.getBounds();
			const size = Math.max(4, line.width - 1);
			arrows.forEach(({ position, angle }, i) => {
				if (!bounds.hasPoint(position)) {
					markers.get(i)?.setMap(null);
					markers.delete(i);
					return;
				}
				if (markers.has(i)) return;
				const arrow = document.createElement('div');
				arrow.className = 'bus-route-arrow';
				arrow.style.width = arrow.style.height = size + 'px';
				arrow.style.transform = 'rotate(' + angle + 'rad)';
				markers.set(
					i,
					new naver.maps.Marker({
						map,
						position,
						clickable: false,
						zIndex: 1,
						icon: {
							content: arrow,
							size: new naver.maps.Size(size, size),
							anchor: new naver.maps.Point(size / 2, size / 2),
						},
					}),
				);
			});
		};
		refresh();
		const listener = naver.maps.Event.addListener(map, 'idle', refresh);
		return () => {
			if (!naver.maps) return;
			naver.maps.Event.removeListener(listener);
			for (const marker of markers.values()) marker.setMap(null);
			road.setMap(null);
			casing.setMap(null);
		};
	}, [mapRef, line]);
	return line;
}

type Snapshot = { tracks: Track[]; now: number; received: number };
type VisibleBus = Bus & { track: Track; estimated: boolean; clockOffset: number };
function usePositions(line: BusLine, route: Route, id: string) {
	const [snapshot, setSnapshot] = useState<Snapshot>();
	const [failed, setFailed] = useState(false);
	const [reduced, setReduced] = useState(false);
	const [clock, setClock] = useState(0);
	useEffect(() => {
		let pending: AbortController | undefined;
		let timer: number | undefined;
		let tracks = new Map<string, Track>();
		const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
		const preference = () => setReduced(motion.matches);
		preference();
		motion.addEventListener('change', preference);
		async function load() {
			if (document.hidden || pending) return;
			const controller = new AbortController();
			pending = controller;
			let delay = 5000;
			try {
				const res = await fetch('/api/bus-positions?line=' + id, {
					signal: AbortSignal.any([
						controller.signal,
						AbortSignal.timeout(8000),
					]),
					cache: 'no-store',
				});
				if (!res.ok) throw new Error();
				const data = await res.json();
				if (controller.signal.aborted) return;
				const received = Date.now();
				setClock(received);
				delay = data.refreshIn ?? 3000;
				const updated: Track[] = data.buses.map((bus: Bus) =>
					updateTrack(route, tracks.get(bus.vehicle), bus, data.now),
				);
				tracks = new Map(updated.map((track) => [track.report.vehicle, track]));
				setSnapshot({ tracks: updated, now: data.now, received });
				setFailed(false);
			} catch {
				if (!controller.signal.aborted) setFailed(true);
			} finally {
				if (pending === controller) {
					pending = undefined;
					if (!controller.signal.aborted)
						timer = window.setTimeout(load, delay);
				}
			}
		}
		function visibility() {
			if (document.hidden) {
				window.clearTimeout(timer);
				pending?.abort();
				pending = undefined;
				tracks.clear();
				setSnapshot(undefined);
			} else void load();
		}
		void load();

		const tick = window.setInterval(() => {
			if (!document.hidden) setClock(Date.now());
		}, 1000);
		document.addEventListener('visibilitychange', visibility);
		return () => {
			pending?.abort();
			window.clearTimeout(timer);
			window.clearInterval(tick);
			motion.removeEventListener('change', preference);
			document.removeEventListener('visibilitychange', visibility);
		};
	}, [id, route]);
	const now = snapshot ? snapshot.now + clock - snapshot.received : 0;
	const buses = useMemo<VisibleBus[]>(() => {
		if (!snapshot) return [];
		return snapshot.tracks
			.filter((track) => now - track.report.reported < 60000)
			.map((track) => {
				const estimated =
					!reduced &&
					(track.speed > 0 || (track.settling === true && now < track.until));
				const frame = estimated
					? track.at(now)
					: { point: track.report.point, offset: track.offset };
				return {
					...track.report,
					track,
					estimated,
					clockOffset: snapshot.now - snapshot.received,
					point:
						frame.offset === null ? frame.point : line.position(frame.offset),
				};
			});
	}, [snapshot, now, reduced, line]);
	return {
		now,
		failed,
		loading: !snapshot,
		buses,
	};
}

function BusPin({
	line,
	label,
	mapRef,
	bus,
	selected,
	delayed,
	onSelect,
	shift,
}: {
	mapRef: MapRef;
	line: BusLine;
	label: string;
	bus: VisibleBus;
	selected: boolean;
	delayed: boolean;
	onSelect: (id: string) => void;
	shift: number | undefined;
}) {
	const debug = useContext(DeveloperMode);
	const marker = useRef<naver.maps.Marker | null>(null);
	const { vehicle, track, estimated, clockOffset } = bus;

	useEffect(() => {
		const map = mapRef.current;
		if (!map || !naver.maps) return;
		const pin = new naver.maps.Marker({
			map,
			title: debug ? vehicle : label,
			position: map.getCenter(),
		});
		marker.current = pin;
		const listener = naver.maps.Event.addListener(pin, 'click', () =>
			onSelect(vehicle),
		);
		return () => {
			marker.current = null;
			if (!naver.maps) return;
			naver.maps.Event.removeListener(listener);
			pin.setMap(null);
		};
	}, [mapRef, vehicle, onSelect, debug, label]);
	useEffect(() => {
		const pin = marker.current;
		if (!pin || !naver.maps) return;
		let frame: number;
		function draw() {
			if (!naver.maps || !pin) return;
			const now = Date.now() + clockOffset;
			const { point, offset } = estimated
				? track.at(now)
				: { point: track.report.point, offset: track.offset };
			if (offset !== null && track.report.stopIndex !== line.terminal) {
				const model = pin.getElement()?.querySelector<HTMLElement>('.bus-model');
				if (model) drawBus(model, line.bearing(offset));
			}
			pin.setPosition(
				new naver.maps.LatLng(
					...(offset === null ? point : line.position(offset)),
				),
			);
			if (estimated && now < track.until) frame = requestAnimationFrame(draw);
		}
		draw();
		return () => cancelAnimationFrame(frame);
	}, [track, estimated, clockOffset, line]);

	useEffect(() => {
		if (
			!debug ||
			!naver.maps ||
			track.offset === null ||
			!selected ||
			!mapRef.current
		)
			return;
		const gps = new naver.maps.Marker({
			map: mapRef.current,
			position: new naver.maps.LatLng(...track.report.point),
			clickable: false,
			zIndex: 15,
			icon: {
				content: '<div class="bus-fix"></div>',
				size: new naver.maps.Size(12, 12),
				anchor: new naver.maps.Point(6, 6),
			},
		});
		return () => {
			if (naver.maps) gps.setMap(null);
		};
	}, [track, selected, mapRef, debug]);

	useEffect(() => {
		if (!naver.maps || !marker.current) return;
		const el = document.createElement('div');
		el.className =
			'bus-pin' + (delayed ? ' delayed' : '') + (selected ? ' selected' : '');
		const model = document.createElement('div');
		model.className = 'bus-model';
		const offset = estimated
			? track.at(Date.now() + clockOffset).offset
			: track.offset;
		if (offset !== null && track.report.stopIndex !== line.terminal)
			drawBus(model, line.bearing(offset));
		el.append(model);
		const badge = document.createElement('span');
		badge.textContent = label;
		if (debug && estimated) el.classList.add('estimated');
		if (shift !== undefined) {
			badge.style.transform = 'translateY(' + shift + 'px)';
			el.append(badge);
		}
		marker.current.setIcon({
			content: el,
			size: new naver.maps.Size(64, 52),
			anchor: new naver.maps.Point(32, 21),
		});
		marker.current.setZIndex(selected ? 30 : 20);
	}, [selected, delayed, label, shift, estimated, track, line, clockOffset, debug]);
	return null;
}

type LiveProps = {
	busNumber: string;
	onBusChange: (number: string) => void;
	stopIndex: number | null;
	setStopIndex: (i: number | null) => void;
	onExplore: () => void;
	lang: Language;
	mapRef: MapRef;
	selected: string;
	setSelected: (id: string) => void;
};

export function LiveBuses(props: LiveProps) {
	const service =
		busRoutes.find((row) => row.number === props.busNumber) ?? busRoutes[0];
	const { setSelected, setStopIndex, mapRef, onExplore } = props;
	useEffect(
		() => () => {
			setSelected('');
			setStopIndex(null);
		},
		[setSelected, setStopIndex],
	);
	function switchLine(next: BusRoute, stopId = '') {
		const index = next.stops.findIndex((stop) => stop.id === stopId);
		if (next === service) return;
		setSelected('');
		setStopIndex(index < 0 ? null : index);
		props.onBusChange(next.number);
		onExplore();
		if (mapRef.current && naver.maps) fitRoute(mapRef.current, next);
	}
	// Remount the tracker so old requests and vehicle histories cannot leak across lines.
	return (
		<RouteBuses
			key={service.id}
			{...props}
			service={service}
			switchLine={switchLine}
		/>
	);
}

function fitRoute(map: naver.maps.Map, service: BusRoute) {
	map.fitBounds(
		service.points.map((point) => new naver.maps.LatLng(...point)),
		{ left: 42, right: 55, top: 60, bottom: 44 },
	);
}

function RouteBuses({
	stopIndex,
	setStopIndex,
	onExplore,
	lang,
	mapRef,
	selected,
	setSelected,
	service,
	switchLine,
}: LiveProps & { service: BusRoute; switchLine: (line: BusRoute, id?: string) => void }) {
	const debug = useContext(DeveloperMode);
	const villageStops = service.stops;
	const route = useMemo(
		() => makeRoute(service.points, service.vertices, service.stops),
		[service],
	);
	const line = useBusLine(mapRef, service, route);
	const { buses, now, failed, loading } = usePositions(line, route, service.id);
	// Prioritize the selected label when buses share a stop.
	const ordered = useMemo(
		() =>
			[...buses].sort(
				(a, b) => Number(b.vehicle === selected) - Number(a.vehicle === selected),
			),
		[buses, selected],
	);
	const offsets = useLabelOffsets(mapRef, ordered);
	const active = buses.find((bus) => bus.vehicle === selected);
	useEffect(() => {
		if (selected && !active) setSelected('');
	}, [selected, active, setSelected]);
	const follow = useRef(false);
	const explore = useCallback(() => {
		follow.current = false;
		onExplore();
	}, [onExplore]);
	const selectStop = useCallback(
		(i: number | null) => {
			setStopIndex(i);
			// Opening or closing a stop card must never take the camera from a bus.
			const map = mapRef.current;
			if (i === null || follow.current || !map || !naver.maps) return;
			onExplore();
			map.setZoom(Math.max(map.getZoom(), 19), false);
			map.panTo(new naver.maps.LatLng(...villageStops[i].point));
		},
		[mapRef, onExplore, setStopIndex, villageStops],
	);
	const activeId = active?.vehicle;
	useEffect(() => {
		const map = mapRef.current;
		if (!activeId || !map || !naver.maps) {
			follow.current = false;
			return;
		}
		onExplore();
		follow.current = true;
		map.setZoom(Math.max(17, map.getZoom()), false);
		const drag = naver.maps.Event.addListener(map, 'dragstart', () => {
			follow.current = false;
		});
		return () => {
			if (naver.maps) naver.maps.Event.removeListener(drag);
		};
	}, [activeId, mapRef, onExplore]);
	useEffect(() => {
		const map = mapRef.current;
		if (!active || !map || !naver.maps || !follow.current) return;
		const target = new naver.maps.LatLng(...active.point);
		// NAVER offsets are relative to the overlay pane, which moves when panning.
		const projection = map.getProjection();
		const offset = projection.fromCoordToOffset(target);
		const center = projection.fromCoordToOffset(map.getCenter());
		const size = map.getSize();
		if (
			Math.abs(offset.x - center.x) > size.width * 0.3 ||
			Math.abs(offset.y - center.y) > size.height * 0.25
		)
			map.panTo(target, { duration: 850 });
	}, [active, mapRef]);
	function overview() {
		const map = mapRef.current;
		if (!map || !naver.maps) return;
		explore();
		fitRoute(map, service);
	}
	return (
		<div className='live-buses'>
			<div className='line-picker' role='group' aria-label={t.liveMap[lang]}>
				{busRoutes.map((row) => (
					<button
						key={row.id}
						aria-pressed={row === service}
						onClick={() => switchLine(row)}
					>
						{t.busBadge[lang].replace('{number}', row.number)}
					</button>
				))}
			</div>
			{debug && (
				<div className='bus-heading'>
					<strong>{t.busLine[lang].replace('{number}', service.number)}</strong>
					<small>BIMS · GPS (KST)</small>
				</div>
			)}
			{failed ? (
				<p>{debug ? t.busError[lang] : t.liveError[lang]}</p>
			) : !buses.length ? (
				<p>
					{loading
						? t.busLoading[lang]
						: debug
							? t.busEmpty[lang]
							: t.liveEmpty[lang]}
				</p>
			) : !debug && buses.some((bus) => now - bus.reported >= 30000) ? (
				<p>{t.liveLate[lang]}</p>
			) : null}
			{active && (
				<div className='bus-selection'>
					{debug && (
						<span>
							#{active.vehicle} · GPS{' '}
							{new Intl.RelativeTimeFormat(lang).format(
								-Math.floor((now - active.reported) / 1000),
								'second',
							)}
						</span>
					)}
					<button onClick={overview}>{t.busOverview[lang]}</button>
					{active.stopIndex && (
						<div className='bus-direction'>
							{active.stopIndex < service.turn
								? t.toHaeundae[lang]
								: active.stopIndex < villageStops.length
									? t.toCheongsapo[lang]
									: t.lastStop[lang]}
						</div>
					)}
					<button onClick={() => setSelected('')} aria-label={t.close[lang]}>
						×
					</button>
					{debug && <small>{t.busApprox[lang]} · © OpenStreetMap</small>}
					{debug && active.track.offset !== null && (
						<small className='fix-key'>{t.busFix[lang]}</small>
					)}
				</div>
			)}
			<BusStops
				service={service}
				switchLine={switchLine}
				mapRef={mapRef}
				lang={lang}
				index={stopIndex}
				onSelect={selectStop}
				overview={active ? undefined : overview}
			/>
			{buses.map((bus) => (
				<BusPin
					key={bus.vehicle}
					line={line}
					label={t.busBadge[lang].replace('{number}', service.number)}
					mapRef={mapRef}
					bus={bus}
					selected={bus.vehicle === selected}
					delayed={debug && now - bus.reported >= 30000}
					onSelect={setSelected}
					shift={offsets[bus.vehicle]}
				/>
			))}
			{debug && (
				<div className='vehicle-list'>
					{buses.map((bus) => {
						const delayed = now - bus.reported >= 30000;
						const time = new Date(bus.reported + 32400000)
							.toISOString()
							.slice(11, 19);
						const focused = bus.vehicle === selected;
						return (
							<button
								key={bus.vehicle}
								aria-label={
									t.busFocus[lang] +
									' ' +
									bus.vehicle +
									' GPS ' +
									time +
									(bus.estimated ? ' ' + t.busEstimate[lang] : '') +
									(delayed ? ' ' + t.busDelay[lang] : '')
								}
								aria-pressed={focused}
								onClick={() => setSelected(focused ? '' : bus.vehicle)}
							>
								<strong>{bus.vehicle}</strong>
								<span>{time}</span>
								<small className={delayed ? 'late' : 'status'}>
									{bus.estimated ? t.busEstimate[lang] : 'GPS'}
									{delayed ? ' · ' + t.busDelay[lang] : ''}
								</small>
							</button>
						);
					})}
				</div>
			)}
		</div>
	);
}
