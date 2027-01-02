'use client';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { BusArrivals, arrivalText } from './bus-arrivals';
import { useStopLines } from './bus-stops';
import { DeveloperMode } from './planner-mode';
import { useCallback, useEffect, useRef, useState } from 'react';
import { suffix, type Language } from '../../data/languages';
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
type Screen = 'home' | 'start' | 'choices' | 'route' | 'live';
export function StationPlanner({
	lang,
	debug,
	initialLive,
}: {
	lang: Language;
	debug: boolean;
	initialLive: boolean;
}) {
	const router = useRouter();
	const [screen, setScreen] = useState<Screen>(initialLive ? 'live' : 'home');
	const [busNumber, setBusNumber] = useState('2');
	const mapOpen = screen === 'route' || screen === 'live';
	const direct = screen === 'live';
	const go = useCallback((next: Screen) => {
		setScreen(next);
		window.scrollTo({ top: 0, behavior: 'instant' });
	}, []);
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
	const selectStation = useCallback(
		(next: Station) => {
			if (next.id === station.id) return;
			setStation(next);
			setMode('walk');
			if (screen !== 'home') go(origin ? 'choices' : 'home');
		},
		[station, screen, go, origin],
	);
	const transfer = transfers[station.id];
	const cheongsapo = station.id === 'cheongsapo';
	const showBuses = direct || (mode === 'bus' && cheongsapo);
	const arrivals = useStopLines(
		cheongsapo && (screen === 'choices' || (screen === 'route' && mode === 'bus'))
			? '186130103'
			: '',
	);
	const key = [station.id, origin?.point.join(','), mode, attempt].join('/');
	const exitWalk = origin?.index === 0 && mode === 'bus' && station.id === 'cheongsapo';
	const shown = exitWalk
		? { data: jangsanWalk, error: undefined }
		: result?.key === key
			? result
			: null;
	const route = shown?.data ?? null;
	const needsRoute = screen === 'choices' || screen === 'route';
	useEffect(() => {
		if (!origin || exitWalk || !needsRoute || result?.key === key) return;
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
	}, [origin, station.id, mode, key, exitWalk, needsRoute, result?.key]);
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
					go('choices');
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
		setOrigin({ point: starts[index].point, index });
		go('choices');
	}
	const originName =
		origin?.index != null ? starts[origin.index].name[lang] : t.origin[lang];
	const walkEnd = mode === 'walk' ? station.name[lang] : transfer.name[lang];
	function openRoute(next: 'walk' | 'bus', number = '2') {
		if (next === mode && shown?.error) setAttempt((n) => n + 1);
		setMode(next);
		setBusNumber(number);
		go('route');
	}
	function back() {
		if (initialLive && direct) {
			router.replace('/map' + suffix(lang));
			return;
		}
		if (screen === 'route') {
			setMode('walk');
			go('choices');
			return;
		}
		stopLocation();
		setLive(null);
		setOrigin(null);
		setLocationState('idle');
		setMode('walk');
		go(screen === 'choices' ? 'start' : 'home');
	}
	function liveMap(number = '2') {
		stopLocation();
		setOrigin(null);
		setLive(null);
		setLocationState('idle');
		setMode('walk');
		setBusNumber(number);
		go('live');
	}
	const name = station.name[lang];
	const badge = (number: string) => t.busBadge[lang].replace('{number}', number);
	const arrival = (number: string) =>
		arrivals?.find((row) => row.id === (number === '7' ? '5290907000' : '5290902000'))
			?.arrivals[0];
	const guide = cheongsapo ? t.stationIntro[lang] : station.guide[lang];
	const liveButton = (
		<button className='live-link' onClick={() => liveMap()}>
			<span className='live-signal' aria-hidden='true' />
			{t.liveMap[lang]}
			<span aria-hidden='true'>↗</span>
		</button>
	);
	const notice = (
		<>
			{' '}
			{origin && !shown && <p className='station-notice'>{t.loading[lang]}</p>}
			{shown?.error && (
				<div className='station-notice'>
					{t[shown.error][lang]}{' '}
					<button onClick={() => setAttempt((v) => v + 1)}>
						{t.retry[lang]}
					</button>
				</div>
			)}
		</>
	);
	const operator = (
		<a className='operator-link' href='https://www.bluelinepark.com/mapList.do'>
			{t.operator[lang]} ↗
		</a>
	);
	return (
		<DeveloperMode.Provider value={debug}>
			{screen === 'home' ? (
				<div className='trip-intro'>
					<div className='station-hero'>
						<p>{t.park[lang]}</p>
						<h1>{t.title[lang]}</h1>
					</div>
					<section className='trip-card'>
						<h2>{t.stations[lang]}</h2>
						<div
							className='station-tabs'
							role='group'
							aria-label={t.stations[lang]}
						>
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
						<div aria-live='polite' className='trip-guide'>
							{lang !== 'ko' && <b lang='ko'>{station.name.ko}</b>}
							<p>{guide}</p>
						</div>
						<button className='location-button' onClick={() => go('start')}>
							{t.directions[lang]} <span aria-hidden='true'>→</span>
						</button>
						{liveButton}
						{operator}
					</section>
				</div>
			) : (
				<>
					<div className='trip-bar'>
						<button onClick={back} aria-label={t.back[lang]}>
							←
						</button>
						<h1>{direct ? t.liveMap[lang] : name}</h1>
						{debug && <small>DEV</small>}
					</div>
					{!mapOpen && (
						<section className='trip-card trip-options'>
							{screen === 'start' ? (
								<>
									<h2>{t.from[lang]}</h2>
									<button
										className='location-button'
										onClick={locate}
										disabled={locationState === 'locating'}
									>
										<span aria-hidden='true'>◎</span>
										{locationState === 'locating'
											? t.locating[lang]
											: t.origin[lang]}
									</button>
									{(locationState === 'positionError' ||
										locationState === 'https') && (
										<p role='alert' className='station-notice'>
											{t[locationState][lang]}
										</p>
									)}
									<p className='route-note'>{t.source[lang]}</p>
									<h3>{t.start[lang]}</h3>
									{starts.map((start, i) => (
										<button
											className='trip-option'
											key={i}
											onClick={() => chooseOrigin(String(i))}
										>
											<b>{start.name[lang]}</b>
											<span aria-hidden='true'>›</span>
										</button>
									))}
								</>
							) : (
								<>
									<div className='trip-summary'>
										<b>
											{originName} → {name}
										</b>
										<button onClick={back}>{t.change[lang]}</button>
									</div>
									<h2>{t.choose[lang]}</h2>
									{cheongsapo ? (
										['2', '7'].map((number) => (
											<button
												key={number}
												className='trip-option trip-option-with-time'
												onClick={() => openRoute('bus', number)}
											>
												<span>
													<b>{badge(number)}</b>
													<small>
														{transfer.name[lang]} →{' '}
														{t.park[lang]}
													</small>
												</span>
												<span className='trip-time'>
													<span>{t.nextBus[lang]}</span>
													<strong
														className={
															arrival(number)
																? ''
																: 'trip-time-status'
														}
													>
														{arrivals === null
															? t.busLoading[lang]
															: arrivalText(
																	lang,
																	arrival(number),
																)}
													</strong>
												</span>
												<span aria-hidden='true'>›</span>
											</button>
										))
									) : (
										<button
											className='trip-option'
											onClick={() => openRoute('bus')}
										>
											<span>
												<b>{t.bus[lang]} · 139</b>
												<small>{transfer.name[lang]}</small>
											</span>
											<span aria-hidden='true'>›</span>
										</button>
									)}
									<button
										className='trip-option trip-option-with-time'
										onClick={() => openRoute('walk')}
									>
										<b>{t.walk[lang]}</b>
										<span className='trip-time'>
											<span>{t.walkDuration[lang]}</span>
											<strong
												className={
													route ? '' : 'trip-time-status'
												}
											>
												{route
													? route.minutes +
														(lang === 'en' ? ' ' : '') +
														t.min[lang]
													: shown?.error
														? t.retry[lang]
														: t.loading[lang]}
											</strong>
										</span>
										<span aria-hidden='true'>›</span>
									</button>
									{liveButton}
								</>
							)}
						</section>
					)}
					{mapOpen && (
						<section
							className={'station-workspace' + (direct ? ' live-only' : '')}
						>
							<div className='station-geography'>
								<StationMap
									showBuses={showBuses}
									busNumber={busNumber}
									onBusChange={liveMap}
									lang={lang}
									station={station}
									onSelect={selectStation}
									route={direct ? null : route}
									live={direct ? null : live}
									start={
										!direct && origin?.index != null
											? origin.point
											: null
									}
								/>
							</div>
							{!direct && (
								<div className='station-panel'>
									<p className='station-kicker'>
										{originName} → {name}
									</p>
									<h2>
										{mode === 'bus'
											? cheongsapo
												? badge(busNumber)
												: t.bus[lang] + ' 139'
											: t.walk[lang]}
									</h2>
									{notice}
									{route && (
										<section className='route-result'>
											<h3>
												{mode === 'bus'
													? t.boardWalk[lang]
													: t.walk[lang]}{' '}
												· {route.minutes} {t.min[lang]}{' '}
												<small>
													{route.meters >= 1000
														? (route.meters / 1000).toFixed(
																1,
															) + ' km'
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
																	: t[step.turn][
																			lang
																		]}{' '}
																{step.street}{' '}
																{step.meters > 0 && (
																	<small>
																		· {step.meters} m
																	</small>
																)}
															</li>
														))}
													</ol>
												</details>
											)}
										</section>
									)}

									{mode === 'bus' && (
										<div className='station-access'>
											<h3>{transfer.name[lang]}</h3>
											{cheongsapo && arrival(busNumber) && (
												<b>
													{t.nextBus[lang]} ·{' '}
													{arrivalText(
														lang,
														arrival(busNumber),
													)}
												</b>
											)}
											<p>
												{cheongsapo && busNumber === '7'
													? guide
													: transfer.ride[lang]}
											</p>
											{debug && cheongsapo && busNumber === '2' && (
												<BusArrivals lang={lang} />
											)}
										</div>
									)}
									{operator}
								</div>
							)}
							<footer className='routing-credit'>
								<a href='https://routing.openstreetmap.de/about.html'>
									OSRM · FOSSGIS
								</a>{' '}
								·{' '}
								<a href='https://www.openstreetmap.org/copyright'>
									© OpenStreetMap
								</a>
							</footer>
						</section>
					)}
				</>
			)}
		</DeveloperMode.Provider>
	);
}
