import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef } from 'react';
import { places } from '../../data/places';
import { suffix, type Language } from '../../data/languages';

export default function BackupMap({ lang }: { lang: Language }) {
	const canvas = useRef<HTMLDivElement>(null);
	useEffect(() => {
		const el = canvas.current;
		if (!el) return;
		const map = L.map(el, { zoomSnap: 0.25, scrollWheelZoom: false });
		L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
			attribution:
				'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
		}).addTo(map);
		places.forEach((place, i) => {
			const link = document.createElement('a');
			link.href = '/places/' + place.slug + suffix(lang);
			link.className = 'city-pin';
			link.textContent = String(i + 1);
			link.dataset.place = place.slug;
			link.setAttribute('aria-label', place.title[lang]);
			L.marker(place.point, {
				keyboard: false,
				icon: L.divIcon({ html: link, className: '', iconSize: [26, 26] }),
			}).addTo(map);
		});
		const compact = () => {
			el.classList.toggle('city-wide', map.getZoom() < 13);
		};
		map.on('zoomend', compact);
		const observer = new ResizeObserver(() => {
			map.invalidateSize();
			map.fitBounds(
				[
					[34.99, 128.8],
					[35.4, 129.32],
				],
				{ padding: [24, 32], animate: false },
			);
			compact();
		});
		observer.observe(el);
		return () => {
			observer.disconnect();
			map.remove();
		};
	}, [lang]);
	return <div className='city-canvas' ref={canvas} />;
}
