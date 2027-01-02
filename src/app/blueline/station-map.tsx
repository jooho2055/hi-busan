'use client';

import dynamic from 'next/dynamic';
import Script from 'next/script';
import { useEffect, useState } from 'react';
import type { Language } from '../../data/languages';
import type { Point, Station, WalkRoute } from '../../data/stations';
import { stationText as t } from '../../data/stations';
import NaverMap from './naver-map';

export type StationMapProps = {
	lang: Language;
	showBuses: boolean;
	busNumber: string;
	onBusChange: (number: string) => void;
	station: Station;
	onSelect: (station: Station) => void;
	route: WalkRoute | null;
	live: Point | null;
	start: Point | null;
};

const clientId = process.env.NEXT_PUBLIC_NAVER_MAP_CLIENT_ID?.trim();
const LeafletMap = dynamic(() => import('./leaflet-map'), {
	ssr: false,
	loading: () => <div className='station-map station-loading' />,
});

declare global {
	interface Window {
		navermap_authFailure?: () => void;
	}
}

export default function StationMap(props: StationMapProps) {
	// NAVER sets the base map language once when the SDK loads.
	const [language] = useState(props.lang.startsWith('zh') ? 'zh' : props.lang);
	const [status, setStatus] = useState<'ready' | 'loading' | 'failed'>('loading');

	useEffect(() => {
		if (!clientId || status === 'failed') return;
		const fail = () => setStatus('failed');
		window.navermap_authFailure = fail;
		const timeout = status === 'loading' ? window.setTimeout(fail, 12000) : undefined;
		return () => {
			window.clearTimeout(timeout);
			if (window.navermap_authFailure === fail) delete window.navermap_authFailure;
		};
	}, [status]);

	if (!clientId || status === 'failed')
		return (
			<>
				{props.showBuses && (
					<p className='station-notice'>{t.liveError[props.lang]}</p>
				)}
				<LeafletMap {...props} />
			</>
		);

	return (
		<>
			<Script
				id='naver-maps-sdk'
				src={`https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${encodeURIComponent(clientId)}&language=${language}`}
				onReady={() => {
					if (typeof naver === 'undefined' || !naver.maps?.Map) {
						setStatus('failed');
						return;
					}
					setStatus((prev) => (prev === 'failed' ? prev : 'ready'));
				}}
				onError={() => setStatus('failed')}
			/>
			{status === 'ready' ? (
				<NaverMap {...props} />
			) : (
				<div className='station-map station-loading' aria-busy='true' />
			)}
		</>
	);
}
