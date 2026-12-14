import Link from 'next/link';
import Image from 'next/image';
import { Picks } from './picks';
import { SiteHeader } from '../site-header';
import { readLanguage, copy } from '../../data/languages';
import { places } from '../../data/places';
export default async function Home({ searchParams }: PageProps<'/home'>) {
	const lang = readLanguage((await searchParams).lang);
	return (
		<main className='shell hub' lang={lang}>
			<SiteHeader lang={lang} path='/home' />
			<Picks lang={lang} />
			<section className='areas'>
				<h2>{copy[lang].areas}</h2>
				<div>
					{[
						['Haeundae', '해운대', 'cheongsapo'],
						['Suyeong', '수영', 'gwangalli'],
					].map(([en, , id]) => (
						<Link
							key={en}
							href={{
								pathname: '/places',
								query: { area: en, ...(lang === 'en' ? {} : { lang }) },
							}}
						>
							<Image
								src={'/places/' + id + '.webp'}
								alt=''
								width={504}
								height={332}
							/>
							<span>{places.find((p) => p.slug === id)?.region[lang]}</span>
						</Link>
					))}
				</div>
			</section>
			<div className='mx-[4%] mt-6 grid gap-4'>
				{[
					['walk', 'Cheongsapo harbor walk', '청사포 항구 산책길'],
					['market', 'Haeundae Traditional Market', '해운대전통시장 골목'],
					[
						'yonggungsa',
						'Haedong Yonggungsa by the sea',
						'바닷가의 해동용궁사',
					],
				].map(([id]) => (
					<Image
						key={id}
						src={'/places/' + id + '.webp'}
						alt={
							places.find(
								(p) => p.slug === (id === 'walk' ? 'cheongsapo' : id),
							)?.title[lang] ?? ''
						}
						width={504}
						height={332}
						sizes='(max-width: 864px) 92vw, 795px'
						className='aspect-[3/2] w-full rounded-xl object-cover'
					/>
				))}
			</div>
		</main>
	);
}
