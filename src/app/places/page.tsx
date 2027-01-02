import Image from 'next/image';
import Link from 'next/link';
import { discoveryCopy } from '../../data/discovery-copy';
import { copy, readLanguage, suffix } from '../../data/languages';
import { places } from '../../data/places';
import { stationText } from '../../data/stations';
import { navigation } from '../navigation';
import { SiteHeader } from '../site-header';
import { Icon } from '../ui-icon';
import './explore.css';

const categories = ['places', 'food', 'itineraries', 'transit', 'tips'] as const;
const order = ['cheongsapo', 'gwangalli', 'gamcheon', 'yonggungsa', 'market'];

function ExplorePhoto({ id }: { id: string }) {
	return (
		<Image
			src={'/places/' + id + '.webp'}
			alt=''
			width={504}
			height={270}
			sizes='(max-width: 864px) 92vw, 795px'
		/>
	);
}

export default async function Explore({ searchParams }: PageProps<'/places'>) {
	const params = await searchParams;
	const lang = readLanguage(params.lang);
	const t = copy[lang];
	const discovery = discoveryCopy[lang];
	const category =
		params.view === 'cafes'
			? 'cafes'
			: (categories.find((item) => item === params.view) ?? 'places');
	const area = places.find((place) => place.region.en === params.area)?.region;
	const query = typeof params.q === 'string' ? params.q.trim() : '';
	const words = query.normalize('NFKC').toLowerCase().split(/\s+/);
	const defaultExplore = category === 'places' && !query && !area;
	const results = [...places]
		.sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug))
		.filter((place) => {
			if (area && area.en !== place.region.en) return false;
			if (category === 'itineraries' && place.region.en !== 'Haeundae')
				return false;
			if (category === 'food' && place.slug !== 'market') return false;
			const names = [
				...Object.values(place.title),
				...Object.values(place.region),
				...Object.values(place.headline),
			]
				.join(' ')
				.normalize('NFKC')
				.toLowerCase();
			return words.every((word) => names.includes(word));
		});
	const title = query
		? `${discovery.search} · ${query}`
		: (area?.[lang] ?? (category === 'cafes' ? discovery.cafes : t[category]));

	return (
		<main className='shell explore-page' lang={lang}>
			<SiteHeader path='/places' lang={lang}>
				{defaultExplore && <h1 className='sr-only'>{navigation[lang][1]}</h1>}
				<nav className='explore-tabs' aria-label={t.travelMenu}>
					{categories.map((tab) => (
						<Link
							key={tab}
							aria-current={category === tab ? 'page' : undefined}
							href={{
								pathname: '/places',
								query: {
									...(lang === 'en' ? {} : { lang }),
									...(tab === 'places' ? {} : { view: tab }),
								},
							}}
						>
							{t[tab]}
						</Link>
					))}
				</nav>
			</SiteHeader>
			<section className='explore-content'>
				{!defaultExplore && <h1>{title}</h1>}
				{category === 'transit' && (
					<Link className='explore-transit' href={'/blueline' + suffix(lang)}>
						<Icon name='bus' />
						<span>{stationText.link[lang]}</span>
						<Icon name='arrow' />
					</Link>
				)}
				{category === 'tips' ? (
					<div className='explore-tip'>
						<Icon name='map' />
						<h2>{t.map}</h2>
						<p>{t.mapTip}</p>
					</div>
				) : category === 'cafes' ? (
					<p className='intro'>{discovery.noCafes}</p>
				) : !results.length ? (
					<>
						<p className='intro'>{discovery.noMatches}</p>
						<Link href={'/places' + suffix(lang)}>{t.all} →</Link>
					</>
				) : (
					<>
						{category === 'itineraries' && (
							<h2 className='explore-outing'>{t.outing}</h2>
						)}
						<ul className='explore-list'>
							{results.map((place) => (
								<li key={place.slug}>
									<Link
										className='explore-card'
										href={'/places/' + place.slug + suffix(lang)}
									>
										<ExplorePhoto
											id={
												place.slug === 'cheongsapo' &&
												category !== 'itineraries'
													? place.featured
													: place.slug
											}
										/>
										<div className='explore-caption'>
											<div>
												<h2>{place.title[lang]}</h2>
												<p>{place.region[lang]}</p>
											</div>
											<Icon name='next' />
										</div>
										{category === 'food' && (
											<p>{place.intro[lang]}</p>
										)}
										{category === 'transit' && (
											<p>{place.directions[lang]}</p>
										)}
									</Link>
									{category === 'food' && (
										<figure className='explore-food'>
											<ExplorePhoto id={place.photo} />
											<figcaption>
												{place.activity[lang]}
											</figcaption>
										</figure>
									)}
								</li>
							))}
						</ul>
					</>
				)}
			</section>
		</main>
	);
}
