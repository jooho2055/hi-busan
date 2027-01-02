import { SavePlace } from './saved/saved-places';
import { stationText } from '../data/stations';
import { SiteHeader } from './site-header';
import Link from 'next/link';
import Image from 'next/image';
import { places } from '../data/places';

import { copy, suffix as languageSuffix, type Language } from '../data/languages';
type Place = (typeof places)[number];

export function Guide({
	place,
	lang,
	view,
	area,
}: {
	place?: Place;
	lang: Language;
	view?: string;
	area?: string;
}) {
	const t = copy[lang];
	const sectionTitle =
		{ tips: t.tips, food: t.food, itineraries: t.itineraries, transit: t.transit }[
			view ?? ''
		] ?? t.places;
	const suffix = languageSuffix(lang);
	const path = place ? '/places/' + place.slug : '/places';
	const photo = (id: string) => (
		<Image
			src={'/places/' + id + '.webp'}
			alt=''
			width={504}
			height={332}
			className='photo'
		/>
	);
	return (
		<main lang={lang} className='shell'>
			<SiteHeader
				key={path + '?' + (view ?? '') + (area ?? '')}
				path={path}
				lang={lang}
				view={view}
				area={area}
			/>
			{place ? (
				<article>
					<Link className='back' href={'/places' + suffix}>
						← {t.all}
					</Link>
					{photo(place.slug)}
					<div className='copy'>
						<div className='place-actions'>
							<p className='region'>{place.region[lang]}</p>
							<SavePlace slug={place.slug} lang={lang} />
						</div>
						<h1>{place.title[lang]}</h1>
						<p lang={lang === 'ko' ? 'en' : 'ko'}>
							{lang === 'ko' ? place.title.en : place.title.ko}
						</p>
						<p className='intro'>{place.intro[lang]}</p>
						{place.slug === 'cheongsapo' && (
							<Link className='blueline-link' href={'/blueline' + suffix}>
								{stationText.link[lang]} <span aria-hidden='true'>→</span>
							</Link>
						)}
						<details>
							<summary>{t.directions}</summary>
							<p>{place.directions[lang]}</p>
						</details>
						<h2>{t.activity}</h2>
						{photo(place.photo)}
						<p className='caption'>{place.activity[lang]}</p>
						<h2>{t.nearby}</h2>
						<p>{place.nearby[lang]}</p>
					</div>
				</article>
			) : (
				<section className='copy'>
					<h1>
						{places.find((p) => p.region.en === area)?.region[lang] ??
							sectionTitle}
					</h1>
					{view === 'transit' && (
						<Link className='blueline-link' href={'/blueline' + suffix}>
							{stationText.link[lang]} <span aria-hidden='true'>→</span>
						</Link>
					)}
					{view === 'tips' ? (
						<section>
							<h2>{t.map}</h2>
							<p>{t.mapTip}</p>
						</section>
					) : (
						<>
							{view === 'itineraries' && <h2>{t.outing}</h2>}
							<div className='cards'>
								{places
									.filter(
										(p) =>
											(!area || area === p.region.en) &&
											(view !== 'itineraries' ||
												p.region.en === 'Haeundae') &&
											(view !== 'food' || p.slug === 'market'),
									)
									.map((p) => (
										<Link
											key={p.slug}
											className='card'
											href={'/places/' + p.slug + suffix}
										>
											{photo(p.slug)}
											<h2>
												{p.title[lang]}{' '}
												<span aria-hidden='true'>↗</span>
											</h2>
											<p>
												{view === 'transit'
													? p.directions[lang]
													: p.intro[lang]}
											</p>
										</Link>
									))}
							</div>
						</>
					)}
				</section>
			)}
		</main>
	);
}
