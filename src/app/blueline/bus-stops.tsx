import { DeveloperMode } from './planner-mode';
import { useContext, useEffect, useState, useRef, type RefObject } from 'react';
import { busRoutes, type BusRoute } from '../../data/bus-routes';
import { stationText as t } from '../../data/stations';
import type { Language } from '../../data/languages';

import type { StopLine } from '../api/cheongsapo-arrivals/bims';
import { arrivalText } from './bus-arrivals';
import { refreshMs } from './arrival-clock';

const text = {
	en: ['Buses at this stop', 'Checking routes…', 'Other routes unavailable', 'Close'],
	ko: ['경유 버스', '경유 노선 조회 중…', '추가 노선 정보가 없어요', '닫기'],
	ja: ['停車するバス', '路線を検索中…', 'ほかの路線情報はありません', '閉じる'],
	'zh-TW': ['停靠公車', '正在查詢路線…', '暫無其他路線資訊', '關閉'],
	'zh-CN': ['停靠公交', '正在查询线路…', '暂无其他线路信息', '关闭'],
};

type RouteChoice = {
	service: BusRoute;
	switchLine: (next: BusRoute, id: string) => void;
};
export function useStopLines(id: string) {
	const [lines, setLines] = useState<StopLine[] | null>(null);

	useEffect(() => {
		if (!id) return;
		let pending: AbortController | undefined;
		async function load() {
			if (document.hidden || pending) return;
			const controller = new AbortController();
			pending = controller;
			try {
				const response = await fetch('/api/stop-buses?id=' + id, {
					signal: controller.signal,
					cache: 'no-store',
				});
				if (!response.ok) throw Error('Stop unavailable');
				const result = await response.json();
				if (!controller.signal.aborted) setLines(result.lines);
			} catch {
				if (!controller.signal.aborted) setLines([]);
			} finally {
				pending = undefined;
			}
		}
		void load();
		const timer = window.setInterval(load, refreshMs);
		document.addEventListener('visibilitychange', load);
		return () => {
			pending?.abort();
			window.clearInterval(timer);
			document.removeEventListener('visibilitychange', load);
		};
	}, [id]);
	return lines;
}
function StopLines({
	id,
	lang,
	service,
	switchLine,
}: { id: string; lang: Language } & RouteChoice) {
	const debug = useContext(DeveloperMode);
	const lines = useStopLines(id);
	const [title, loading, unavailable] = text[lang];
	// Show known services immediately, even when BIMS has no predictions.
	const known = busRoutes.filter((route) => route.stops.some((stop) => stop.id === id));
	const other =
		lines?.filter((row) => !known.some((route) => route.id === row.id)) ?? [];
	const status = lines === null ? loading : !lines.length ? unavailable : null;
	function prediction(row?: StopLine) {
		const arrival = row?.arrivals[0];
		return (
			<span>
				{status ?? arrivalText(lang, arrival)}
				{debug && arrival?.vehicle && ' · #' + arrival.vehicle}
			</span>
		);
	}
	return (
		<section className='stop-lines' aria-label={title}>
			<strong>{title}</strong>
			<ul>
				{known.map((route) => (
					<li key={route.id}>
						<button
							type='button'
							aria-pressed={route === service}
							onClick={() => switchLine(route, id)}
						>
							<b>{t.busBadge[lang].replace('{number}', route.number)}</b>
							{prediction(lines?.find((row) => row.id === route.id))}
							{route !== service && <span aria-hidden='true'>›</span>}
						</button>
					</li>
				))}
				{other.map((row) => (
					<li key={row.id}>
						<b lang='ko'>{row.name}</b>
						{prediction(row)}
					</li>
				))}
			</ul>
		</section>
	);
}

export function BusStops({
	service,
	switchLine,
	mapRef,
	lang,
	index,
	onSelect,
	overview,
}: RouteChoice & {
	mapRef: RefObject<naver.maps.Map | null>;
	lang: Language;
	index: number | null;
	onSelect: (i: number | null) => void;
	overview?: () => void;
}) {
	const debug = useContext(DeveloperMode);
	const villageStops = service.stops;
	const markers = useRef<naver.maps.Marker[]>([]);
	useEffect(() => {
		const map = mapRef.current;
		if (!map || !naver.maps) return;
		const pins = villageStops.map((stop, i) => {
			const sign = document.createElement('div');
			sign.className = 'village-stop';
			const position = new naver.maps.LatLng(...stop.point);
			const marker = new naver.maps.Marker({
				map,
				position,
				title: stop.name,
				zIndex: 3,
				icon: {
					content: sign,
					size: new naver.maps.Size(22, 22),
					anchor: new naver.maps.Point(11, 11),
				},
			});
			const listener = naver.maps.Event.addListener(marker, 'click', () =>
				onSelect(i),
			);
			return { marker, listener };
		});
		markers.current = pins.map((pin) => pin.marker);
		return () => {
			markers.current = [];
			if (!naver.maps) return;
			for (const { marker, listener } of pins) {
				naver.maps.Event.removeListener(listener);
				marker.setMap(null);
			}
		};
	}, [mapRef, onSelect, villageStops]);
	useEffect(() => {
		if (index === null || !naver.maps) return;
		const pin = markers.current[index];
		const el = pin.getElement()?.querySelector('.village-stop');
		el?.classList.add('active');
		pin.setZIndex(16);
		return () => {
			el?.classList.remove('active');
			if (naver.maps) pin.setZIndex(3);
		};
	}, [index]);
	function direction(i: number) {
		if (i === villageStops.length - 1) return t.lastStop[lang];
		return i < service.turn - 1 ? t.toHaeundae[lang] : t.toCheongsapo[lang];
	}
	const stop = index === null ? null : villageStops[index];
	const next = index === null ? null : villageStops[index + 1];
	return (
		<div className='bus-stops'>
			{debug && (
				<select
					aria-label={t.stopList[lang]}
					value={index ?? ''}
					onChange={(event) => {
						const value = event.target.value;
						if (!value) {
							onSelect(null);
							return;
						}
						onSelect(Number(value));
					}}
				>
					<option value=''>
						{t.stopList[lang]} · {villageStops.length}
					</option>
					{villageStops.map((item, i) => (
						<option key={item.id} value={i}>
							{i + 1}. {item.name} · {direction(i)}
						</option>
					))}
				</select>
			)}
			{stop && index !== null && (
				<div className='stop-info' aria-live='polite'>
					<div className='stop-actions'>
						<b lang='ko'>{stop.name}</b>
						<strong>
							{t.busBadge[lang].replace('{number}', service.number)} ·{' '}
							{direction(index)}
						</strong>
						{overview && (
							<button onClick={overview}>{t.busOverview[lang]}</button>
						)}
						<button onClick={() => onSelect(null)} aria-label={text[lang][3]}>
							×
						</button>
					</div>
					{next && (
						<div>
							{t.nextStop[lang]} · <span lang='ko'>{next.name}</span>
						</div>
					)}
					<StopLines
						service={service}
						switchLine={switchLine}
						key={stop.id}
						id={stop.id}
						lang={lang}
					/>
				</div>
			)}
		</div>
	);
}
