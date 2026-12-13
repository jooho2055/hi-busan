import Link from 'next/link';
import Image from 'next/image';
import { Picks } from './picks';
import { SiteHeader } from '../site-header';
export default async function Home({ searchParams }: PageProps<'/home'>) {
	const ko = (await searchParams).lang === 'ko';
	return (
		<main className='shell hub' lang={ko ? 'ko' : 'en'}>
			<SiteHeader ko={ko} path='/home' />
			<Picks ko={ko} />
			<section className='areas'>
				<h2>{ko ? '지역별로 둘러보기' : 'Explore by area'}</h2>
				<div>
					{[
						['Haeundae', '해운대', 'cheongsapo'],
						['Suyeong', '수영', 'gwangalli'],
					].map(([en, kr, id]) => (
						<Link
							key={en}
							href={{
								pathname: '/places',
								query: { area: en, ...(ko ? { lang: 'ko' } : {}) },
							}}
						>
							<Image
								src={'/places/' + id + '.webp'}
								alt=''
								width={504}
								height={332}
							/>
							<span>{ko ? kr : en}</span>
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
				].map(([id, en, kr]) => (
					<Image
						key={id}
						src={'/places/' + id + '.webp'}
						alt={ko ? kr : en}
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
