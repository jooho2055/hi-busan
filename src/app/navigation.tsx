import { Icon } from './ui-icon';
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
					<Icon name={name} />
					{navigation[lang][i]}
				</Link>
			))}
		</nav>
	);
}
