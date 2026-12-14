'use client';

import { useState } from 'react';
import type { Language } from '../../data/languages';

const labels = {
	en: [
		'Check bus arrivals',
		'Checking…',
		'No arrivals reported',
		'Live arrivals unavailable',
		'Due now',
		' min',
	],
	ko: [
		'실시간 버스 도착 확인',
		'조회 중…',
		'현재 도착 예측이 없어요',
		'실시간 정보를 가져올 수 없어요',
		'곧 도착',
		'분 후',
	],
	ja: [
		'バスの到着情報',
		'取得中…',
		'到着予測がありません',
		'リアルタイム情報を取得できません',
		'まもなく到着',
		'分後',
	],
	'zh-TW': [
		'查詢公車到站時間',
		'查詢中…',
		'目前沒有到站預測',
		'目前無法取得即時資訊',
		'即將到站',
		' 分鐘後',
	],
	'zh-CN': [
		'查询公交到站时间',
		'查询中…',
		'目前没有到站预测',
		'暂时无法获取实时信息',
		'即将到站',
		' 分钟后',
	],
};

export function BusArrivals({ lang }: { lang: Language }) {
	const [loading, setLoading] = useState(false);
	const [minutes, setMinutes] = useState<number[] | null>(null);
	const [checkedAt, setCheckedAt] = useState<Date | null>(null);
	const [failed, setFailed] = useState(false);
	const [check, checking, empty, unavailable, due, unit] = labels[lang];

	async function refresh() {
		setLoading(true);
		setFailed(false);
		setMinutes(null);
		setCheckedAt(null);
		try {
			const response = await fetch('/api/cheongsapo-arrivals', {
				cache: 'no-store',
			});
			if (!response.ok) throw new Error('Arrival service unavailable');
			const result = await response.json();
			setMinutes(result.minutes);
			setCheckedAt(new Date());
		} catch {
			setFailed(true);
		} finally {
			setLoading(false);
		}
	}

	return (
		<div className='bus-arrivals'>
			<button type='button' onClick={refresh} disabled={loading}>
				{loading ? checking : check}
			</button>
			<div role='status'>
				{failed && unavailable}
				{minutes &&
					(minutes.length
						? minutes
								.map((value) => (value === 0 ? due : value + unit))
								.join(' · ')
						: empty)}
				{checkedAt && (
					<time dateTime={checkedAt.toISOString()}>
						{' '}
						·{' '}
						{checkedAt.toLocaleTimeString(lang, {
							hour: '2-digit',
							minute: '2-digit',
							timeZone: 'Asia/Seoul',
						})}{' '}
						KST
					</time>
				)}
			</div>
		</div>
	);
}
