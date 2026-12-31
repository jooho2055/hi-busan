import { useEffect, useState, useCallback, useRef, type RefObject } from 'react';
import { villageStops } from '../../data/haeundae-2-stops';
import { stationText as t } from '../../data/stations';
import type { Language } from '../../data/languages';

export function BusStops({
	mapRef,
	lang,
	onExplore,
}: {
	mapRef: RefObject<naver.maps.Map | null>;
	lang: Language;
	onExplore: () => void;
}) {
	const [index, setIndex] = useState<number | null>(null);
	const markers = useRef<naver.maps.Marker[]>([]);
	const choose = useCallback(
		(i: number) => {
			const map = mapRef.current;
			if (!map || !naver.maps) return;
			onExplore();
			setIndex(i);
			map.setZoom(Math.max(map.getZoom(), 19), false);
			map.panTo(new naver.maps.LatLng(...villageStops[i].point));
		},
		[mapRef, onExplore],
	);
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
				choose(i),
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
	}, [mapRef, choose]);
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
		return i < 24 ? t.toHaeundae[lang] : t.toCheongsapo[lang];
	}
	const stop = index === null ? null : villageStops[index];
	const next = index === null ? null : villageStops[index + 1];
	return (
		<div className='bus-stops'>
			<select
				aria-label={t.stopList[lang]}
				value={index ?? ''}
				onChange={(event) => {
					const value = event.target.value;
					if (!value) {
						setIndex(null);
						return;
					}
					choose(Number(value));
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
			{stop && index !== null && (
				<div className='stop-info' aria-live='polite'>
					<strong>
						{t.busBadge[lang]} · {direction(index)}
					</strong>
					{next && (
						<div>
							{t.nextStop[lang]} · <span lang='ko'>{next.name}</span>
						</div>
					)}
				</div>
			)}
		</div>
	);
}
