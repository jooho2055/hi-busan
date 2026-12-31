import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import type { Language } from '../../data/languages';
import { BusStops } from './bus-stops';
import { drawBus } from './bus-model';
import { makeRoute, updateTrack, type Track } from './bus-motion';
import { haeundaeTwo, stopVertices } from '../../data/haeundae-2';
import { villageStops } from '../../data/haeundae-2-stops';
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

const route = makeRoute(haeundaeTwo, stopVertices, villageStops);
type Snapshot = { tracks: Track[]; now: number; received: number };
type VisibleBus = Bus & { track: Track; estimated: boolean; clockOffset: number };
function usePositions() {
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
				const res = await fetch('/api/bus-positions', {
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
	}, []);
	const now = snapshot ? snapshot.now + clock - snapshot.received : 0;
	const buses = useMemo<VisibleBus[]>(() => {
		if (!snapshot) return [];
		return snapshot.tracks
			.filter((track) => now - track.report.reported < 60000)
			.map((track) => {
				const estimated =
					!reduced &&
					(track.speed > 0 || (track.settling === true && now < track.until));
				return {
					...track.report,
					track,
					estimated,
					clockOffset: snapshot.now - snapshot.received,
					point: estimated ? track.at(now).point : track.report.point,
				};
			});
	}, [snapshot, now, reduced]);
	return {
		now,
		failed,
		loading: !snapshot,
		buses,
	};
}

function BusPin({
	label,
	mapRef,
	bus,
	selected,
	delayed,
	onSelect,
	shift,
}: {
	mapRef: MapRef;
	label: string;
	bus: VisibleBus;
	selected: boolean;
	delayed: boolean;
	onSelect: (id: string) => void;
	shift: number | undefined;
}) {
	const marker = useRef<naver.maps.Marker | null>(null);
	const { vehicle, track, estimated, clockOffset } = bus;

	useEffect(() => {
		const map = mapRef.current;
		if (!map || !naver.maps) return;
		const pin = new naver.maps.Marker({
			map,
			title: vehicle,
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
	}, [mapRef, vehicle, onSelect]);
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
			if (offset !== null && track.report.stopIndex !== 50) {
				const model = pin.getElement()?.querySelector<HTMLElement>('.bus-model');
				if (model) drawBus(model, route.bearing(offset));
			}
			pin.setPosition(new naver.maps.LatLng(...point));
			if (estimated && now < track.until) frame = requestAnimationFrame(draw);
		}
		draw();
		return () => cancelAnimationFrame(frame);
	}, [track, estimated, clockOffset]);

	useEffect(() => {
		if (!naver.maps || !estimated || !selected || !mapRef.current) return;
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
	}, [track, estimated, selected, mapRef]);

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
		if (offset !== null && track.report.stopIndex !== 50)
			drawBus(model, route.bearing(offset));
		el.append(model);
		const badge = document.createElement('span');
		badge.textContent = label;
		if (estimated) el.classList.add('estimated');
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
	}, [selected, delayed, label, shift, estimated, track]);
	return null;
}

export function LiveBuses({
	onExplore,
	lang,
	mapRef,
	selected,
	setSelected,
}: {
	onExplore: () => void;
	lang: Language;
	mapRef: MapRef;
	selected: string;
	setSelected: (id: string) => void;
}) {
	const { buses, now, failed, loading } = usePositions();
	// Prioritize the selected label when buses share a stop.
	const ordered = useMemo(
		() =>
			[...buses].sort(
				(a, b) => Number(b.vehicle === selected) - Number(a.vehicle === selected),
			),
		[buses, selected],
	);
	const offsets = useLabelOffsets(mapRef, ordered);
	useEffect(() => () => setSelected(''), [setSelected]);
	const active = buses.find((bus) => bus.vehicle === selected);
	useEffect(() => {
		if (selected && !active) setSelected('');
	}, [selected, active, setSelected]);
	const follow = useRef(false);
	const explore = useCallback(() => {
		follow.current = false;
		onExplore();
	}, [onExplore]);
	const activeId = active?.vehicle;
	useEffect(() => {
		const map = mapRef.current;
		if (!activeId || !map || !naver.maps) return;
		onExplore();
		follow.current = true;
		map.setZoom(16, false);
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
		map.fitBounds(
			haeundaeTwo.map((point) => new naver.maps.LatLng(...point)),
			{ left: 42, right: 55, top: 60, bottom: 44 },
		);
	}
	return (
		<div className='live-buses'>
			<div className='bus-heading'>
				<strong>{t.busLine[lang]}</strong>
				<small>BIMS · GPS (KST)</small>
			</div>
			{failed ? (
				<p>{t.busError[lang]}</p>
			) : (
				!buses.length && <p>{loading ? t.busLoading[lang] : t.busEmpty[lang]}</p>
			)}
			{active && (
				<div className='bus-selection'>
					<span>
						#{active.vehicle} · GPS{' '}
						{new Intl.RelativeTimeFormat(lang).format(
							-Math.floor((now - active.reported) / 1000),
							'second',
						)}
					</span>
					<button onClick={overview}>{t.busOverview[lang]}</button>
					{active.stopIndex && (
						<div className='bus-direction'>
							{active.stopIndex < 25
								? t.toHaeundae[lang]
								: active.stopIndex < 50
									? t.toCheongsapo[lang]
									: t.lastStop[lang]}
						</div>
					)}
					<small>{t.busApprox[lang]} · © OpenStreetMap</small>
					{active.estimated && (
						<small className='fix-key'>{t.busFix[lang]}</small>
					)}
				</div>
			)}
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
							<BusPin
								label={t.busBadge[lang]}
								mapRef={mapRef}
								bus={bus}
								selected={focused}
								delayed={delayed}
								onSelect={setSelected}
								shift={offsets[bus.vehicle]}
							/>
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
			<BusStops mapRef={mapRef} lang={lang} onExplore={explore} />
		</div>
	);
}
