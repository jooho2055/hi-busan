'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { copy, suffix, type Language } from '../../data/languages';
import { places } from '../../data/places';
import { MapProvider } from '../map-provider';

const BackupMap = dynamic(() => import('./backup-map'), { ssr: false });
function NaverCity({ lang }: { lang: Language }) {
	const canvas = useRef<HTMLDivElement>(null);
	useEffect(() => {
		const el = canvas.current;
		if (!el || !naver.maps) return;
		const map = new naver.maps.Map(el, {
			center: new naver.maps.LatLng(35.19, 129.06),
			zoom: 10,
			zoomControl: true,
			zoomControlOptions: {
				position: naver.maps.Position.RIGHT_CENTER,
				style: naver.maps.ZoomControlStyle.SMALL,
			},
		});
		const markers = places.map((place, i) => {
			const link = document.createElement('a');
			link.href = '/places/' + place.slug + suffix(lang);
			link.className = 'city-pin';
			link.textContent = String(i + 1);
			link.setAttribute('aria-label', place.title[lang]);
			link.dataset.place = place.slug;
			return new naver.maps.Marker({
				map,
				title: place.title[lang],
				position: new naver.maps.LatLng(...place.point),
				icon: {
					content: link,
					size: new naver.maps.Size(26, 26),
					anchor: new naver.maps.Point(13, 13),
				},
			});
		});
		const compact = () => el.classList.toggle('city-wide', map.getZoom() < 13);
		const zoom = naver.maps.Event.addListener(map, 'zoom_changed', compact);
		const observer = new ResizeObserver(() => {
			if (!naver.maps) return;
			map.autoResize();
			map.fitBounds(
				[
					new naver.maps.LatLng(34.99, 128.8),
					new naver.maps.LatLng(35.4, 129.32),
				],
				{ top: 22, right: 24, bottom: 36, left: 24 },
			);
			compact();
		});
		observer.observe(el);
		return () => {
			observer.disconnect();
			if (!naver.maps) return;
			naver.maps.Event.removeListener(zoom);
			markers.forEach((marker) => marker.setMap(null));
			map.destroy();
		};
	}, [lang]);
	return <div className='city-canvas' ref={canvas} />;
}
export function CityMap({ lang }: { lang: Language }) {
	return (
		<>
			<div className='city-frame'>
				<MapProvider
					lang={lang}
					loading={<div className='city-canvas' aria-busy='true' />}
					fallback={<BackupMap lang={lang} />}
				>
					<NaverCity lang={lang} />
				</MapProvider>
			</div>
			<section className='city-places'>
				<h2>{copy[lang].places}</h2>
				{places.map((place, i) => (
					<Link key={place.slug} href={'/places/' + place.slug + suffix(lang)}>
						<span>{i + 1}</span>
						{place.title[lang]}
						<small>{place.region[lang]}</small>
						<b aria-hidden='true'>›</b>
					</Link>
				))}
			</section>
		</>
	);
}
