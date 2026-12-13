'use client';
import Link from 'next/link';
import { BrandLogo } from './brand-logo';
import { useEffect, useState } from 'react';
const menus = [
	{ en: 'Places', ko: '장소', view: '' },
	{ en: 'Food', ko: '음식', view: 'food' },
	{ en: 'Itineraries', ko: '여행 코스', view: 'itineraries' },
	{ en: 'Transit', ko: '교통', view: 'transit' },
	{ en: 'Travel Tips', ko: '여행 팁', view: 'tips' },
];

export function SiteHeader({
	path,
	ko,
	view,
	area,
}: {
	path: string;
	ko: boolean;
	view?: string;
	area?: string;
}) {
	const [hidden, setHidden] = useState(false);
	useEffect(() => {
		let previous = window.scrollY;
		function onScroll() {
			const limit =
				document.documentElement.scrollHeight -
				document.documentElement.clientHeight;
			const y = Math.max(0, Math.min(window.scrollY, limit));
			if (y === 0 || Math.abs(y - previous) >= 6) {
				setHidden(y > 6 && y > previous);
				previous = y;
			}
		}
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => window.removeEventListener('scroll', onScroll);
	}, []);
	const languageQuery = {
		...(view ? { view } : {}),
		...(area ? { area } : {}),
		...(ko ? {} : { lang: 'ko' }),
	};
	return (
		<div className='site-header'>
			<header>
				<Link href={ko ? '/home?lang=ko' : '/home'} className='brand'>
					<BrandLogo />
				</Link>
				<Link
					scroll={false}
					href={{ pathname: path, query: languageQuery }}
					hrefLang={ko ? 'en' : 'ko'}
				>
					{ko ? 'English' : '한국어'}
				</Link>
			</header>
			<nav
				aria-label={ko ? '여행 메뉴' : 'Travel menu'}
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
								...(ko ? { lang: 'ko' } : {}),
							},
						}}
					>
						{ko ? menu.ko : menu.en}
					</Link>
				))}
			</nav>
		</div>
	);
}
