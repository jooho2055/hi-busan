'use client';
import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Language } from '../../data/languages';
import {
	stations,
	stationText as t,
	type Station,
	type Point,
	type WalkRoute,
} from '../../data/stations';

const bounds = L.latLngBounds([35.153, 129.157], [35.186, 129.208]);
function fitStations(map: L.Map) {
	map.fitBounds(L.latLngBounds(stations.map((station) => station.point)), {
		paddingTopLeft: [50, 52],
		paddingBottomRight: [50, 38],
		animate: false,
	});
}
export default function StationMap({
	lang,
	station,
	onSelect,
	route,
	live,
	start,
}: {
	lang: Language;
	station: Station;
	onSelect: (station: Station) => void;
	route: WalkRoute | null;
	live: Point | null;
	start: Point | null;
}) {
	const canvas = useRef<HTMLDivElement>(null);
	const mapRef = useRef<L.Map | null>(null);
	useEffect(() => {
		const el = canvas.current;
		if (!el) return;
		const map = L.map(el, {
			scrollWheelZoom: false,
			zoomSnap: 0.1,
			zoomDelta: 1,
			minZoom: 8,
			maxZoom: 19,
			zoomControl: false,
			attributionControl: true,
		});
		mapRef.current = map;
		map.attributionControl.setPrefix(false);
		L.control.zoom({ position: 'topright' }).addTo(map);
		L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
			maxZoom: 19,
			attribution:
				'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
		}).addTo(map);
		const base = L.imageOverlay('/maps/blueline.svg', bounds, {
			interactive: false,
		}).addTo(map);
		const showDetail = () => {
			base.setOpacity(map.getZoom() >= 16 ? 0 : 1);
		};
		map.on('zoomend', showDetail);
		fitStations(map);
		const observer = new ResizeObserver(() => {
			map.invalidateSize();
		});
		observer.observe(el);
		return () => {
			observer.disconnect();
			map.remove();
			mapRef.current = null;
		};
	}, []);
	useEffect(() => {
		const map = mapRef.current;
		if (!map) return;
		const layer = L.layerGroup().addTo(map);
		for (const item of stations) {
			const label = item.name[lang];
			const marker = L.marker(item.point, {
				title: label,
				alt: label,
				zIndexOffset: item.id === station.id ? 100 : 0,
				icon: L.divIcon({
					className: 'station-pin' + (item.id === station.id ? ' active' : ''),
					iconSize: [18, 18],
					iconAnchor: [9, 9],
				}),
			}).addTo(layer);
			marker
				.bindTooltip(label, {
					permanent: true,
					direction: 'top',
					offset: [0, -8],
					className: 'station-label',
					interactive: true,
				})
				.openTooltip();
			marker.on('click', () => onSelect(item));
			marker.getTooltip()?.on('click', () => onSelect(item));
		}
		return () => {
			layer.remove();
		};
	}, [lang, station, onSelect]);
	useEffect(() => {
		const map = mapRef.current;
		if (!map) return;
		const layer = L.layerGroup().addTo(map);
		if (route) {
			L.polyline(route.line, { color: '#fff', weight: 8 }).addTo(layer);
			L.polyline(route.line, { color: '#196ac9', weight: 4 }).addTo(layer);
			const region = L.latLngBounds(route.line).extend(station.point);
			if (start) region.extend(start);
			map.fitBounds(region, { padding: [42, 48], maxZoom: 16, animate: false });
		} else fitStations(map);
		if (start)
			L.circleMarker(start, {
				radius: 6,
				color: 'white',
				fillColor: '#196ac9',
				fillOpacity: 1,
				weight: 2,
			}).addTo(layer);
		return () => {
			layer.remove();
		};
	}, [route, station, start]);
	useEffect(() => {
		if (!live || !mapRef.current) return;
		const marker = L.circleMarker(live, {
			radius: 7,
			color: '#fff',
			weight: 3,
			fillColor: '#1768c3',
			fillOpacity: 1,
		})
			.addTo(mapRef.current)
			.bindTooltip(t.origin[lang]);
		return () => {
			marker.remove();
		};
	}, [live, lang]);
	return (
		<div className='station-map-wrap'>
			<div ref={canvas} className='station-map' aria-label={t.link[lang]} />
			<button
				className='map-overview'
				onClick={() => {
					if (mapRef.current) fitStations(mapRef.current);
				}}
			>
				{t.restore[lang]}
			</button>
		</div>
	);
}
