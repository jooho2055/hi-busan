import Link from 'next/link';
import { copy, readLanguage } from '../../data/languages';
import { SiteHeader } from '../site-header';
import { CityMap } from './city-map';
import './map.css';

export default async function MapPage({ searchParams }: PageProps<'/map'>) {
	const lang = readLanguage((await searchParams).lang);
	return (
		<main className='shell city-shell' lang={lang}>
			<SiteHeader path='/map' lang={lang} />
			<div className='city-toolbar'>
				<h1>
					{
						{
							en: 'Busan',
							ko: '부산',
							ja: '釜山',
							'zh-TW': '釜山',
							'zh-CN': '釜山',
						}[lang]
					}
				</h1>
				<Link
					prefetch={false}
					href={{
						pathname: '/blueline',
						query: { map: 'live', ...(lang === 'en' ? {} : { lang }) },
					}}
				>
					<svg
						width='20'
						height='20'
						viewBox='0 0 24 24'
						fill='none'
						stroke='currentColor'
						strokeWidth='1.8'
						strokeLinecap='round'
						aria-hidden='true'
					>
						<rect x='4' y='3' width='16' height='16' rx='4' />
						<path d='M4 12h16M7 19v2m10-2v2M8 15.5h1m6 0h1M9 6h6' />
					</svg>
					{copy[lang].transit}
				</Link>
			</div>
			<CityMap lang={lang} />
		</main>
	);
}
