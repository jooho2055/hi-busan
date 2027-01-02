import Form from 'next/form';
import Image from 'next/image';
import Link from 'next/link';
import { discoveryCopy } from '../../data/discovery-copy';
import { copy, readLanguage, suffix } from '../../data/languages';
import { places } from '../../data/places';
import { SavePlace } from '../saved/saved-places';
import { SiteHeader } from '../site-header';
import { Icon } from '../ui-icon';
import './home.css';

const recommended = ['cheongsapo', 'gwangalli', 'gamcheon', 'yonggungsa', 'market'];
const regions = new Map(places.map(({ region }) => [region.en, region]));

export default async function Home({ searchParams }: PageProps<'/home'>) {
	const lang = readLanguage((await searchParams).lang);
	const t = discoveryCopy[lang];
	const query = lang === 'en' ? {} : { lang };
	const categories = [
		['lighthouse', t.sights, undefined],
		['food', t.food, 'food'],
		['coffee', t.cafes, 'cafes'],
		['bus', copy[lang].transit, 'transit'],
	] as const;

	return (
		<main className='shell hub travel-home' lang={lang}>
			<SiteHeader lang={lang} path='/home' />
			<div className='home-content'>
				<Form action='/places' className='home-search' role='search'>
					{lang !== 'en' && <input type='hidden' name='lang' value={lang} />}
					<button className='home-search-submit' aria-label={t.search}>
						<Icon name='explore' />
					</button>
					<input
						name='q'
						type='search'
						aria-label={t.prompt}
						placeholder={t.prompt}
					/>
					<details>
						<summary aria-label={t.filter} title={t.filter}>
							<Icon name='sliders' />
						</summary>
						<div className='home-filter'>
							<label htmlFor='home-area'>{t.filter}</label>
							<select id='home-area' name='area'>
								<option value=''>{t.allAreas}</option>
								{Array.from(regions.values(), (region) => (
									<option key={region.en} value={region.en}>
										{region[lang]}
									</option>
								))}
							</select>
							<button className='action'>{t.search}</button>
						</div>
					</details>
				</Form>
				<nav className='home-categories' aria-label={copy[lang].travelMenu}>
					{categories.map(([icon, label, view]) => (
						<Link
							key={icon}
							href={{ pathname: '/places', query: { ...query, view } }}
						>
							<Icon name={icon} />
							<span>{label}</span>
						</Link>
					))}
				</nav>
				<section aria-labelledby='recommended-places'>
					<div className='home-section-title'>
						<h1 id='recommended-places'>{t.recommended}</h1>
						<Link href={'/places' + suffix(lang)} aria-label={copy[lang].all}>
							<Icon name='next' />
						</Link>
					</div>
					<ul className='home-places'>
						{recommended.map((slug) => {
							const place = places.find((item) => item.slug === slug);
							if (!place) return null;
							return (
								<li key={slug}>
									<Link href={'/places/' + slug + suffix(lang)}>
										<Image
											src={
												'/places/' +
												(slug === 'cheongsapo'
													? place.featured
													: slug) +
												'.webp'
											}
											alt=''
											width={504}
											height={421}
											sizes='(max-width: 864px) 46vw, 400px'
										/>
										<h2>{place.title[lang]}</h2>
										<p>{place.region[lang]}</p>
									</Link>
									<SavePlace
										slug={slug}
										lang={lang}
										iconLabel={place.title[lang]}
									/>
								</li>
							);
						})}
					</ul>
				</section>
			</div>
		</main>
	);
}
