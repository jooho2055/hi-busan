import Link from 'next/link';
import Image from 'next/image';
import type { places } from '../data/places';
import { copy, suffix as languageSuffix, type Language } from '../data/languages';
import { stationText } from '../data/stations';
import { SavePlace } from './saved/saved-places';
import { SiteHeader } from './site-header';
import { Icon } from './ui-icon';
import './places/place-detail.css';

export function Guide({
	place,
	lang,
}: {
	place: (typeof places)[number];
	lang: Language;
}) {
	const t = copy[lang];
	const suffix = languageSuffix(lang);
	const secondaryLanguage = lang === 'ko' ? 'en' : 'ko';

	return (
		<main lang={lang} className='shell place-detail'>
			<SiteHeader path={'/places/' + place.slug} lang={lang} />
			<article>
				<Link className='detail-back' href={'/places' + suffix}>
					<span className='detail-back-icon'>
						<Icon name='next' />
					</span>
					{t.all}
				</Link>
				<Image
					src={'/places/' + place.slug + '.webp'}
					alt=''
					width={504}
					height={332}
					sizes='(max-width: 864px) 100vw, 864px'
					className='detail-hero'
				/>
				<div className='detail-content'>
					<div className='detail-heading'>
						<div>
							<p className='detail-region'>{place.region[lang]}</p>
							<h1>{place.title[lang]}</h1>
							<p className='detail-name' lang={secondaryLanguage}>
								{place.title[secondaryLanguage]}
							</p>
						</div>
						<div className='detail-bookmark'>
							<SavePlace slug={place.slug} lang={lang} />
						</div>
					</div>
					<p className='detail-intro'>{place.intro[lang]}</p>
					{place.slug === 'cheongsapo' && (
						<Link
							className='action detail-transit'
							href={'/blueline' + suffix}
						>
							{stationText.link[lang]} <Icon name='arrow' />
						</Link>
					)}
					<details className='detail-directions'>
						<summary>
							{t.directions} <Icon name='chevron' />
						</summary>
						<p>{place.directions[lang]}</p>
					</details>
					<section className='detail-activity'>
						<h2>{t.activity}</h2>
						<figure>
							<Image
								src={'/places/' + place.photo + '.webp'}
								alt=''
								width={504}
								height={280}
								sizes='(max-width: 864px) 92vw, 795px'
							/>
							<figcaption>{place.activity[lang]}</figcaption>
						</figure>
					</section>
					<section className='detail-nearby'>
						<h2>{t.nearby}</h2>
						<p>{place.nearby[lang]}</p>
					</section>
				</div>
			</article>
		</main>
	);
}
