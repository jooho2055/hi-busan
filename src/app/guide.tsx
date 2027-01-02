import Link from 'next/link';
import Image from 'next/image';
import type { places } from '../data/places';
import { copy, suffix as languageSuffix, type Language } from '../data/languages';
import { stationText } from '../data/stations';
import { SavePlace } from './saved/saved-places';
import { SiteHeader } from './site-header';

export function Guide({
	place,
	lang,
}: {
	place: (typeof places)[number];
	lang: Language;
}) {
	const t = copy[lang];
	const suffix = languageSuffix(lang);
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
			<SiteHeader path={'/places/' + place.slug} lang={lang} />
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
		</main>
	);
}
