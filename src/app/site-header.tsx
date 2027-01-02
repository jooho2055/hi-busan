'use client';
import { LanguagePicker } from './language-picker';
import { discoveryCopy } from '../data/discovery-copy';
import { copy, suffix, type Language } from '../data/languages';
import Link from 'next/link';
import { BrandLogo } from './brand-logo';
import { BottomNav, navigation } from './navigation';
const menus = ['', 'food', 'cafes', 'itineraries', 'transit', 'tips'] as const;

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
								key={menu}
								aria-current={
									menu === (view ?? '') ? 'location' : undefined
								}
								href={{
									pathname: '/places',
									query: {
										...(menu ? { view: menu } : {}),
										...(lang === 'en' ? {} : { lang }),
									},
								}}
							>
								{menu === 'cafes'
									? discoveryCopy[lang].cafes
									: copy[lang][menu || 'places']}
							</Link>
						))}
					</nav>
				)}
			</div>
			<BottomNav path={path} lang={lang} />
		</>
	);
}
