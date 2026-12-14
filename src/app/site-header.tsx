'use client';
import { LanguagePicker } from './language-picker';
import { copy, suffix, type Language } from '../data/languages';
import Link from 'next/link';
import { BrandLogo } from './brand-logo';
import { useEffect, useState } from 'react';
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
	const [hidden, setHidden] = useState(false);
	useEffect(() => {
		let anchor = window.scrollY;
		let collapsed = false;
		function onScroll() {
			const limit =
				document.documentElement.scrollHeight -
				document.documentElement.clientHeight;
			const y = Math.max(0, Math.min(window.scrollY, limit));
			anchor = collapsed ? Math.max(anchor, y) : Math.min(anchor, y);
			const next = collapsed
				? y > 12 && anchor - y < 42
				: y > 90 && y - anchor >= 80;
			if (next !== collapsed) {
				collapsed = next;
				anchor = y;
				setHidden(next);
			}
		}
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => window.removeEventListener('scroll', onScroll);
	}, []);

	return (
		<div className='site-header'>
			<header>
				<Link href={'/home' + suffix(lang)} className='brand'>
					<BrandLogo />
				</Link>
				<LanguagePicker lang={lang} />
			</header>
			<nav
				aria-label={copy[lang].travelMenu}
				className='hub-menu'
				data-hidden={hidden}
			>
				{menus.map((menu) => (
					<Link
						key={menu.en}
						aria-current={
							path !== '/home' && menu.view === (view ?? '')
								? 'location'
								: undefined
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
		</div>
	);
}
