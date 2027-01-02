'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Language } from '../../data/languages';

import {
	arrivalDisplay,
	mergeArrivals,
	refreshMs,
	type Arrival,
	type Snapshot,
} from './arrival-clock';

const info = {
	en: [' min', 'Vehicle', 'Awaiting departure', 'Service ended'],
	ko: ['분', '차량', '운행 대기', '운행 종료'],
	ja: ['分', '車両', '出発待ち', '運行終了'],
	'zh-TW': [' 分鐘', '車號', '等待發車', '營運結束'],
	'zh-CN': [' 分钟', '车号', '等待发车', '运营结束'],
};
const busType = {
	en: 'Village Bus',
	ko: '마을버스',
	ja: 'マウルバス',
	'zh-TW': '社區公車',
	'zh-CN': '社区巴士',
};
const labels = {
	en: [
		'Bus arrivals',
		'Toward Cheongsapo',
		'Refresh',
		'Checking…',
		'No arrivals reported',
		'Live arrivals unavailable',
		'Arriving soon',
		'Next bus',
		'Following bus',
		'Checked',
		'{count} stops away',
		'Update delayed',
	],
	ko: [
		'버스 도착 예정',
		'청사포 방면',
		'새로고침',
		'조회 중…',
		'현재 도착 예측이 없어요',
		'실시간 정보를 가져올 수 없어요',
		'곧 도착',
		'다음 버스',
		'그다음 버스',
		'조회',
		'{count}정류장 전',
		'정보 갱신 지연',
	],
	ja: [
		'バスの到着予定',
		'青沙浦方面',
		'更新',
		'取得中…',
		'到着予測がありません',
		'リアルタイム情報を取得できません',
		'まもなく到着',
		'次のバス',
		'その次のバス',
		'確認時刻',
		'あと{count}停留所',
		'情報更新の遅れ',
	],
	'zh-TW': [
		'公車預計到站',
		'往青沙浦',
		'重新整理',
		'查詢中…',
		'目前沒有到站預測',
		'目前無法取得即時資訊',
		'即將到站',
		'下一班',
		'再下一班',
		'查詢時間',
		'還有 {count} 站',
		'資訊更新延遲',
	],
	'zh-CN': [
		'公交预计到站',
		'往青沙浦',
		'刷新',
		'查询中…',
		'目前没有到站预测',
		'暂时无法获取实时信息',
		'即将到站',
		'下一班',
		'再下一班',
		'查询时间',
		'还有 {count} 站',
		'信息更新延迟',
	],
};

export function arrivalText(lang: Language, arrival?: Arrival) {
	const [unit, , waiting, ended] = info[lang];
	const [, , , , empty, , soon] = labels[lang];
	if (!arrival) return empty;
	if (arrival.state === 'waiting') return waiting;
	if (arrival.state === 'ended') return ended;
	if (arrival.state === 'soon' || arrival.minutes === 0 || arrival.stopsAway === 0)
		return soon;
	return arrival.minutes + unit;
}

export function BusArrivals({ lang }: { lang: Language }) {
	const [unit, car, waiting, ended] = info[lang];
	const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
	const [now, setNow] = useState(0);
	const [loading, setLoading] = useState(true);
	const [failed, setFailed] = useState(false);
	const pending = useRef<AbortController | null>(null);
	const [
		title,
		direction,
		refresh,
		checking,
		empty,
		unavailable,
		due,
		next,
		following,
		updated,
		stops,
		delayed,
	] = labels[lang];

	const load = useCallback(async () => {
		if (document.hidden || pending.current) return;
		const controller = new AbortController();
		pending.current = controller;
		setLoading(true);
		try {
			const response = await fetch('/api/cheongsapo-arrivals', {
				cache: 'no-store',
				signal: controller.signal,
			});
			if (!response.ok) throw new Error('Arrival service unavailable');
			const result: { arrivals: Arrival[] } = await response.json();
			if (controller.signal.aborted) return;
			const receivedAt = Date.now();
			setSnapshot((previous) =>
				mergeArrivals(previous, result.arrivals, receivedAt),
			);
			setNow(receivedAt);
			setFailed(false);
		} catch {
			if (!controller.signal.aborted) setFailed(true);
		} finally {
			if (pending.current === controller) {
				pending.current = null;
				setLoading(false);
			}
		}
	}, []);

	useEffect(() => {
		void load();
		const refreshTimer = window.setInterval(load, refreshMs);
		const tick = window.setInterval(() => {
			if (!document.hidden) setNow(Date.now());
		}, 1000);
		function onVisibility() {
			if (document.hidden) return;
			setNow(Date.now());
			void load();
		}
		document.addEventListener('visibilitychange', onVisibility);
		return () => {
			window.clearInterval(refreshTimer);
			window.clearInterval(tick);
			document.removeEventListener('visibilitychange', onVisibility);
			pending.current?.abort();
			pending.current = null;
		};
	}, [load]);

	const predictions =
		snapshot?.arrivals.map((row) => ({
			display: arrivalDisplay(row, now),
			stopsAway: row.stopsAway,
			vehicle: row.vehicle,
		})) ?? [];
	const status = failed
		? unavailable
		: loading && !snapshot
			? checking
			: snapshot?.arrivals.length === 0
				? empty
				: '';
	return (
		<section className='bus-arrivals' aria-label={title}>
			<div className='bus-arrivals-heading'>
				<div>
					<span className='bus-type'>
						<svg
							aria-hidden='true'
							width='16'
							height='16'
							viewBox='0 0 24 24'
							fill='none'
							stroke='currentColor'
							strokeWidth='2'
							strokeLinecap='round'
						>
							<rect x='4' y='3' width='16' height='16' rx='4' />
							<path d='M4 12h16M8 16h1m6 0h1M7 19v2m10-2v2M10 6h4' />
						</svg>
						{busType[lang]}
					</span>
					<h4 lang='ko'>해운대구2</h4>
					<p>
						{direction} <span aria-hidden='true'>→</span>
					</p>
				</div>
				<button
					type='button'
					onClick={load}
					disabled={loading}
					aria-label={refresh}
				>
					<svg
						aria-hidden='true'
						width='22'
						height='22'
						viewBox='0 0 24 24'
						fill='none'
						stroke='currentColor'
						strokeWidth='2'
						strokeLinecap='round'
						strokeLinejoin='round'
					>
						<path d='M21 4v6h-6M21 10a9 9 0 1 0-.6 6' />
					</svg>
				</button>
			</div>
			<div role='status'>{status}</div>
			{snapshot && !failed && (
				<>
					{predictions.length > 0 && (
						<ol>
							{predictions.map(({ display, stopsAway, vehicle }, index) => {
								const stale = display === 'stale';
								const numeric = typeof display === 'number';
								const text = numeric
									? display + unit
									: display === 'waiting'
										? waiting
										: display === 'ended'
											? ended
											: stale
												? delayed
												: due;
								return (
									<li key={index} data-stale={stale}>
										<span>{index === 0 ? next : following}</span>
										<div>
											<strong
												className={
													!numeric ? 'bus-due' : undefined
												}
											>
												{text}
											</strong>
											{!stale &&
												(numeric || display === 'soon') &&
												stopsAway !== null &&
												stopsAway > 0 && (
													<small>
														{lang === 'en' && stopsAway === 1
															? '1 stop away'
															: stops.replace(
																	'{count}',
																	String(stopsAway),
																)}
													</small>
												)}
											{!stale && vehicle && display !== 'ended' && (
												<small>
													{car} · {vehicle}
												</small>
											)}
										</div>
									</li>
								);
							})}
						</ol>
					)}
					<time
						data-live={
							predictions.length > 0 &&
							predictions.every(
								({ display }) =>
									typeof display === 'number' || display === 'soon',
							)
						}
						dateTime={new Date(snapshot.receivedAt).toISOString()}
					>
						{updated}{' '}
						{new Date(snapshot.receivedAt).toLocaleTimeString(lang, {
							hour: '2-digit',
							minute: '2-digit',
							second: '2-digit',
							timeZone: 'Asia/Seoul',
						})}{' '}
						· BIMS
					</time>
				</>
			)}
		</section>
	);
}
