'use client';
import dynamic from 'next/dynamic';
import { BusArrivals } from './bus-arrivals';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Language } from '../../data/languages';
import {
	stations,
	starts,
	transfers,
	stationText as t,
	type Point,
	type Station,
	type WalkRoute,
} from '../../data/stations';
const StationMap = dynamic(() => import('./station-map'), {
	ssr: false,
	loading: () => <div className='station-map station-loading' />,
});
// Exit 5 and the boarding area share a sidewalk. Avoid a routing request
// that would round this short walk down to zero or snap it to the road.
const jangsanWalk: WalkRoute = {
	line: [starts[0].point, transfers.cheongsapo.point],
	meters: 12,
	minutes: 1,
	steps: [],
};

type Origin = { point: Point; index: number | null };
type Result = { key: string; data?: WalkRoute; error?: 'error' | 'range' };
export function StationPlanner({ lang }: { lang: Language }) {
	const [station, setStation] = useState<Station>(stations[1]);
	const [mode, setMode] = useState<'walk' | 'bus'>('walk');
	const [origin, setOrigin] = useState<Origin | null>(null);
	const [live, setLive] = useState<Point | null>(null);
	const [locationState, setLocationState] = useState<
		'idle' | 'locating' | 'positionError' | 'https'
	>('idle');
	const [result, setResult] = useState<Result | null>(null);
	const [attempt, setAttempt] = useState(0);
	const geoWatch = useRef<number | null>(null);
	const generation = useRef(0);
	const stopLocation = useCallback(() => {
		generation.current++;
		if (geoWatch.current !== null) {
			navigator.geolocation.clearWatch(geoWatch.current);
			geoWatch.current = null;
		}
	}, []);
	useEffect(() => stopLocation, [stopLocation]);
	const selectStation = useCallback((next: Station) => setStation(next), []);
	const transfer = transfers[station.id];
	const key = [station.id, origin?.point.join(','), mode, attempt].join('/');
	const exitWalk = origin?.index === 0 && mode === 'bus' && station.id === 'cheongsapo';
	const shown = exitWalk
		? { data: jangsanWalk, error: undefined }
		: result?.key === key
			? result
			: null;
	const route = shown?.data ?? null;
	useEffect(() => {
		if (!origin || exitWalk) return;
		const controller = new AbortController();
		async function load() {
			try {
				const request = () =>
					fetch('/api/station-route', {
						method: 'POST',
						headers: { 'Content-Type': 'application/json' },
						body: JSON.stringify({
							station: station.id,
							mode,
							from: origin!.point,
						}),
						signal: controller.signal,
					});
				let response = await request();
				if (response.status === 429) {
					await new Promise((resolve) => setTimeout(resolve, 1100));
					if (controller.signal.aborted) return;
					response = await request();
				}
				if (response.status === 422) {
					setResult({ key, error: 'range' });
					return;
				}
				if (!response.ok) throw Error('route');
				const data: WalkRoute = await response.json();
				if (!controller.signal.aborted) setResult({ key, data });
			} catch {
				if (!controller.signal.aborted) setResult({ key, error: 'error' });
			}
		}
		void load();
		return () => controller.abort();
	}, [origin, station.id, mode, key, exitWalk]);
	function locate() {
		stopLocation();
		setOrigin(null);
		setLive(null);
		if (!window.isSecureContext) {
			setLocationState('https');
			return;
		}
		if (!navigator.geolocation) {
			setLocationState('positionError');
			return;
		}
		setLocationState('locating');
		const token = generation.current;
		let fixed = false;
		geoWatch.current = navigator.geolocation.watchPosition(
			(position) => {
				if (token !== generation.current) return;
				const point: Point = [
					position.coords.latitude,
					position.coords.longitude,
				];
				setLive(point);
				if (!fixed) {
					fixed = true;
					setOrigin({ point, index: null });
					setLocationState('idle');
				}
			},
			(err) => {
				if (token !== generation.current) return;
				if (!fixed || err.code === 1) {
					stopLocation();
					setLive(null);
					setLocationState('positionError');
				}
			},
			{ enableHighAccuracy: true, timeout: 12000, maximumAge: 15000 },
		);
	}
	function chooseOrigin(value: string) {
		stopLocation();
		setLive(null);
		setLocationState('idle');
		const index = Number(value);
		setOrigin(value === '' ? null : { point: starts[index].point, index });
	}
	const originName =
		origin?.index != null ? starts[origin.index].name[lang] : t.origin[lang];
	const walkEnd = mode === 'walk' ? station.name[lang] : transfer.name[lang];
	return (
		<section className='station-workspace'>
			<div className='station-geography'>
				<div className='station-tabs' role='group' aria-label={t.stations[lang]}>
					{stations.map((item) => (
						<button
							key={item.id}
							aria-pressed={station.id === item.id}
							onClick={() => selectStation(item)}
						>
							{item.name[lang]}
						</button>
					))}
				</div>
				<StationMap
					showBuses={mode === 'bus' && station.id === 'cheongsapo'}
					lang={lang}
					station={station}
					onSelect={selectStation}
					route={route}
					live={live}
					start={origin?.index != null ? origin.point : null}
				/>
			</div>
			<div className='station-panel'>
				<p className='station-kicker'>{t.to[lang]}</p>
				<h2>
					{station.name[lang]}
					<small lang='ko'>{lang !== 'ko' && station.name.ko}</small>
				</h2>
				<div className='station-modes' role='group' aria-label={t.to[lang]}>
					<button
						aria-pressed={mode === 'walk'}
						onClick={() => setMode('walk')}
					>
						{t.walk[lang]}
					</button>
					<button aria-pressed={mode === 'bus'} onClick={() => setMode('bus')}>
						{t.bus[lang]} · {transfer.name[lang]}
					</button>
				</div>
				<button
					type='button'
					className='location-button'
					onClick={locate}
					disabled={locationState === 'locating'}
				>
					<span aria-hidden='true'>◎</span>
					{locationState === 'locating' ? t.locating[lang] : t.locate[lang]}
				</button>
				<label className='manual-start'>
					<span>{t.start[lang]}</span>
					<select
						value={origin?.index ?? ''}
						onChange={(event) => chooseOrigin(event.target.value)}
					>
						<option value=''>—</option>
						{starts.map((start, index) => (
							<option key={index} value={index}>
								{start.name[lang]}
							</option>
						))}
					</select>
				</label>
				<p className='route-note'>{t.source[lang]}</p>
				<div aria-live='polite' aria-atomic='true'>
					{(locationState === 'positionError' || locationState === 'https') && (
						<p className='station-notice'>{t[locationState][lang]}</p>
					)}
					{origin && !shown && (
						<p className='station-notice'>{t.loading[lang]}</p>
					)}
					{shown?.error && (
						<div className='station-notice'>
							{t[shown.error][lang]}{' '}
							{shown.error === 'error' && (
								<button onClick={() => setAttempt((v) => v + 1)}>
									{t.retry[lang]}
								</button>
							)}
						</div>
					)}
				</div>
				{route && (
					<section className='route-result'>
						<h3>
							{t.walk[lang]} · {route.minutes} {t.min[lang]}{' '}
							<small>
								{route.meters >= 1000
									? (route.meters / 1000).toFixed(1) + ' km'
									: route.meters + ' m'}
							</small>
						</h3>
						<p>
							{originName} → {walkEnd}
						</p>
						{route.steps.length > 0 && (
							<details>
								<summary>{t.steps[lang]}</summary>
								<ol>
									{route.steps.map((step, i) => (
										<li key={i}>
											{step.turn === 'arrive'
												? walkEnd
												: t[step.turn][lang]}{' '}
											{step.street}{' '}
											{step.meters > 0 && (
												<small>· {step.meters} m</small>
											)}
										</li>
									))}
								</ol>
							</details>
						)}
					</section>
				)}
				<div className='station-access'>
					<h3>{mode === 'bus' ? transfer.name[lang] : t.bus[lang]}</h3>
					{mode === 'bus' && station.id === 'cheongsapo' && (
						<BusArrivals lang={lang} />
					)}
					<p>{mode === 'bus' ? transfer.ride[lang] : station.guide[lang]}</p>
					<a href='https://www.bluelinepark.com/mapList.do'>
						{t.operator[lang]} ↗
					</a>
				</div>
				<footer className='routing-credit'>
					<a href='https://routing.openstreetmap.de/about.html'>
						OSRM · FOSSGIS
					</a>{' '}
					·{' '}
					<a href='https://www.openstreetmap.org/fixthemap'>OpenStreetMap ↗</a>
				</footer>
			</div>
		</section>
	);
}
