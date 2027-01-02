'use client';
import Script from 'next/script';
import { useEffect, useState, type ReactNode } from 'react';
import type { Language } from '../data/languages';
const clientId = process.env.NEXT_PUBLIC_NAVER_MAP_CLIENT_ID?.trim();
declare global {
	interface Window {
		navermap_authFailure?: () => void;
	}
}

export function MapProvider({
	lang,
	children,
	fallback,
	loading,
}: {
	lang: Language;
	children: ReactNode;
	fallback: ReactNode;
	loading: ReactNode;
}) {
	// NAVER sets the base map language once when the SDK loads.
	const [language] = useState(lang.startsWith('zh') ? 'zh' : lang);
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

	if (!clientId || status === 'failed') return fallback;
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

			{status === 'ready' ? children : loading}
		</>
	);
}
