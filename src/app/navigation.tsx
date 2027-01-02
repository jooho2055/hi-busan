import Link from 'next/link';
import { copy, suffix, type Language } from '../data/languages';

export const navigation = {
	en: [
		'Home',
		'Explore',
		'Map',
		'Saved',
		'Save',
		'Save places from their detail pages.',
		'Storage unavailable',
	],
	ko: [
		'홈',
		'탐색',
		'지도',
		'저장',
		'저장하기',
		'장소 상세에서 저장한 곳을 여기에서 볼 수 있어요.',
		'브라우저 저장 공간을 사용할 수 없어요.',
	],
	ja: [
		'ホーム',
		'探す',
		'地図',
		'保存',
		'保存する',
		'スポットの詳細から保存できます。',
		'保存できません。',
	],
	'zh-TW': [
		'首頁',
		'探索',
		'地圖',
		'收藏',
		'加入收藏',
		'在景點頁面收藏喜歡的地點。',
		'無法使用瀏覽器儲存空間。',
	],
	'zh-CN': [
		'首页',
		'探索',
		'地图',
		'收藏',
		'加入收藏',
		'在景点页面收藏喜欢的地点。',
		'无法使用浏览器存储空间。',
	],
} as const;
const icons = {
	home: 'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
	explore: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6',
	map: 'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2ZM9 3v15m6-12v15',
	saved: 'M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-5Z',
};
export function NavIcon({ name }: { name: keyof typeof icons }) {
	return (
		<svg
			width='23'
			height='23'
			viewBox='0 0 24 24'
			fill='none'
			stroke='currentColor'
			strokeWidth='1.85'
			strokeLinejoin='round'
			strokeLinecap='round'
			aria-hidden='true'
		>
			<path d={icons[name]} />
		</svg>
	);
}
export function BottomNav({ path, lang }: { path: string; lang: Language }) {
	const tabs = [
		['home', '/home'],
		['explore', '/places'],
		['map', '/map'],
		['saved', '/saved'],
	] as const;
	return (
		<nav className='bottom-nav' aria-label={copy[lang].travelMenu}>
			{tabs.map(([name, url], i) => (
				<Link
					key={url}
					href={url + suffix(lang)}
					aria-current={
						path === url ||
						path.startsWith(url + '/') ||
						(name === 'map' && path === '/blueline')
							? 'page'
							: undefined
					}
				>
					<NavIcon name={name} />
					{navigation[lang][i]}
				</Link>
			))}
		</nav>
	);
}
