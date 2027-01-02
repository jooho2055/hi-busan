'use client';
import { LanguagePicker } from './language-picker';
import { copy, suffix, type Language } from '../data/languages';
import Link from 'next/link';
import { BrandLogo } from './brand-logo';
import { BottomNav, navigation } from './navigation';
const menus = [
	{ en: 'Places', ko: '장소', view: '' },
	{ en: 'Food', ko: '음식', view: 'food' },
	{ en: 'Itineraries', ko: '여행 코스', view: 'itineraries' },
	{ en: 'Transit', ko: '교통', view: 'transit' },
	{ en: 'Travel Tips', ko: '여행 팁', view: 'tips' },
] as const;

export function SiteHeader({
	path,
	lang,
	view,
}: {
	path: string;
	lang: Language;
	view?: string;
	area?: string;
}) {
	return (
		<>
			<div className='site-header'>
				<header>
					<Link href={'/home' + suffix(lang)} className='brand'>
						<BrandLogo />
					</Link>
					<LanguagePicker lang={lang} />
				</header>
				{path === '/places' && (
					<nav aria-label={navigation[lang][1]} className='hub-menu'>
						{menus.map((menu) => (
							<Link
								key={menu.en}
								aria-current={
									menu.view === (view ?? '') ? 'location' : undefined
								}
								href={{
									pathname: '/places',
									query: {
										...(menu.view ? { view: menu.view } : {}),
										...(lang === 'en' ? {} : { lang }),
									},
								}}
							>
								{copy[lang][menu.view || 'places']}
							</Link>
						))}
					</nav>
				)}
			</div>
			<BottomNav path={path} lang={lang} />
		</>
	);
}
