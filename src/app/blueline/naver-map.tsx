'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { LiveBuses } from './live-buses';
import { haeundaeTwo } from '../../data/haeundae-2';
import { beachTrainLine } from '../../data/beach-train-line';
import { starts, stations, stationText as t, type Point } from '../../data/stations';
import type { StationMapProps } from './station-map';

const busRegion = [
	...stations.map((item) => item.point),
	...starts.map((item) => item.point),
];
function coordinate(point: Point) {
	return new naver.maps.LatLng(...point);
}

function fit(map: naver.maps.Map, points = stations.map((item) => item.point)) {
	map.fitBounds(points.map(coordinate), {
		top: 52,
		right: 64,
		bottom: 32,
		left: 48,
		maxZoom: 16,
	});
}

function path(
	map: naver.maps.Map,
	points: Point[],
	color: string,
	width: number,
	zIndex: number,
) {
	return new naver.maps.Polyline({
		map,
		path: points.map(coordinate),
		strokeColor: color,
		strokeWeight: width,
		clickable: false,
		zIndex,
	});
}

export default function NaverMap({
	lang,
	showBuses,
	station,
	onSelect,
	route,
	live,
	start,
}: StationMapProps) {
	const canvas = useRef<HTMLDivElement>(null);
	const mapRef = useRef<naver.maps.Map | null>(null);
	const [selectedBus, setSelectedBus] = useState('');
	const view = useRef<'overview' | 'walk' | 'explore'>('overview');
	const explore = useCallback(() => {
		view.current = 'explore';
	}, []);

	useEffect(() => {
		const el = canvas.current;
		if (!el || !naver.maps) return;
		const map = new naver.maps.Map(el, {
			center: coordinate(stations[1].point),
			zoom: 13,
			scrollWheel: false,
			zoomControl: true,
			zoomControlOptions: {
				style: naver.maps.ZoomControlStyle.SMALL,
				position: naver.maps.Position.RIGHT_CENTER,
			},
		});
		mapRef.current = map;
		const rail = path(map, beachTrainLine, '#bd4936', 3, 0);
		const updateLabels = () => {
			el.classList.toggle('detailed-stops', map.getZoom() >= 15);
			el.classList.toggle('compact-pins', map.getZoom() < 13);
		};
		updateLabels();
		const zoom = naver.maps.Event.addListener(map, 'zoom_changed', updateLabels);
		return () => {
			mapRef.current = null;
			// On auth rejection NAVER invalidates its API before React unmounts.
			if (!naver.maps) return;
			naver.maps.Event.removeListener(zoom);
			rail.setMap(null);
			map.destroy();
		};
	}, []);

	useEffect(() => {
		const map = mapRef.current;
		if (!map || !naver.maps) return;
		const remove = stations.map((item) => {
			const selected = item.id === station.id;
			const pin = document.createElement('div');
			pin.className = 'station-pin naver-pin' + (selected ? ' active' : '');
			pin.dataset.station = item.id;
			const label = document.createElement('span');
			label.className = 'station-label';
			label.textContent = item.name[lang];
			pin.append(label);
			const marker = new naver.maps.Marker({
				map,
				position: coordinate(item.point),
				title: item.name[lang],
				zIndex: selected ? 10 : 5,
				icon: {
					content: pin,
					size: new naver.maps.Size(18, 18),
					anchor: new naver.maps.Point(9, 9),
				},
			});
			const click = naver.maps.Event.addListener(marker, 'click', () =>
				onSelect(item),
			);
			return () => {
				naver.maps.Event.removeListener(click);
				marker.setMap(null);
			};
		});
		return () => {
			if (naver.maps) remove.forEach((dispose) => dispose());
		};
	}, [lang, station, onSelect]);

	useEffect(() => {
		const map = mapRef.current;
		const el = canvas.current;
		if (!map || !el || !naver.maps) return;
		const lines = route
			? [
					path(map, route.line, '#ffffff', 8, 1),
					path(map, route.line, '#196ac9', 4, 2),
				]
			: [];
		const region = route
			? [...route.line, station.point, ...(start ? [start] : [])]
			: undefined;
		view.current = route ? 'walk' : 'overview';
		const observer = new ResizeObserver(() => {
			if (!naver.maps) return;
			map.autoResize();
			// A change in the live panel height must not undo a stop selection.
			if (view.current === 'explore') return;
			if (view.current === 'walk' && showBuses && route && route.meters <= 20) {
				map.setZoom(19, false);
				map.panTo(coordinate(route.line[route.line.length - 1]));
				return;
			}
			fit(
				map,
				view.current === 'overview'
					? showBuses
						? busRegion
						: undefined
					: region,
			);
		});
		observer.observe(el);
		return () => {
			observer.disconnect();
			if (naver.maps) lines.forEach((line) => line.setMap(null));
		};
	}, [route, station, start, showBuses]);

	const showLine = showBuses && !!selectedBus;
	useEffect(() => {
		const map = mapRef.current;
		if (!map || !naver.maps || !showLine) return;
		const casing = path(map, haeundaeTwo, '#ffffff', 7, 3);
		const line = path(map, haeundaeTwo, '#008467', 4, 4);
		return () => {
			if (!naver.maps) return;
			casing.setMap(null);
			line.setMap(null);
		};
	}, [showLine]);

	const origin = live ?? start;
	useEffect(() => {
		const map = mapRef.current;
		if (!map || !origin || !naver.maps) return;
		const marker = new naver.maps.Marker({
			map,
			position: coordinate(origin),
			title: t.origin[lang],
			clickable: false,
			zIndex: 4,
			icon: {
				content: '<div class="naver-origin"></div>',
				size: new naver.maps.Size(18, 18),
				anchor: new naver.maps.Point(9, 9),
			},
		});
		return () => {
			if (naver.maps) marker.setMap(null);
		};
	}, [origin, lang]);

	return (
		<div className='station-map-wrap'>
			<div ref={canvas} className='station-map' aria-label={t.link[lang]} />
			<button
				className='map-overview'
				onClick={() => {
					setSelectedBus('');
					view.current = 'overview';
					if (naver.maps && mapRef.current)
						fit(mapRef.current, showBuses ? busRegion : undefined);
				}}
			>
				{t.restore[lang]}
			</button>
			{showBuses && (
				<LiveBuses
					onExplore={explore}
					selected={selectedBus}
					setSelected={setSelectedBus}
					lang={lang}
					mapRef={mapRef}
				/>
			)}
		</div>
	);
}
