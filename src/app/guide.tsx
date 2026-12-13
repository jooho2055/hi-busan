import { SiteHeader } from './site-header';
import Link from 'next/link';
import Image from 'next/image';
import { places } from '../data/places';

type Place = (typeof places)[number];

export function Guide({
	place,
	ko,
	view,
	area,
}: {
	place?: Place;
	ko: boolean;
	view?: string;
	area?: string;
}) {
	const i = ko ? 1 : 0;
	const suffix = ko ? '?lang=ko' : '';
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
		<main lang={ko ? 'ko' : 'en'} className='shell'>
			<SiteHeader
				key={path + '?' + (view ?? '') + (area ?? '')}
				path={path}
				ko={ko}
				view={view}
				area={area}
			/>
			{place ? (
				<article>
					<Link className='back' href={'/places' + suffix}>
						← {ko ? '장소 목록' : 'All places'}
					</Link>
					{photo(place.slug)}
					<div className='copy'>
						<p className='region'>{place.region[i]}</p>
						<h1>{ko ? place.korean : place.name}</h1>
						<p lang={ko ? 'en' : 'ko'}>{ko ? place.name : place.korean}</p>
						<p className='intro'>{place.intro[i]}</p>
						<details>
							<summary>{ko ? '가는 법' : 'Get directions'}</summary>
							<p>{place.directions[i]}</p>
						</details>
						<h2>{ko ? '현장에서 즐길 것' : 'Things to do'}</h2>
						{photo(place.photo)}
						<p className='caption'>{place.activity[i]}</p>
						<h2>{ko ? '주변 둘러보기' : 'Explore nearby'}</h2>
						<p>{place.nearby[i]}</p>
					</div>
				</article>
			) : (
				<section className='copy'>
					<Link className='back' href={'/home' + suffix}>
						← {ko ? '홈' : 'Home'}
					</Link>
					<h1>
						{
							({
								transit: ['Transit', '교통'],
								food: ['Food', '음식'],
								itineraries: ['Itineraries', '여행 코스'],
								tips: ['Travel Tips', '여행 팁'],
							}[view ?? ''] ??
								places.find((p) => p.region[0] === area)?.region ?? [
									'Places',
									'장소',
								])[i]
						}
					</h1>
					{view === 'tips' ? (
						<section>
							<h2>
								{ko ? '지도에서 장소 찾기' : 'Finding places on a map'}
							</h2>
							<p>
								{ko
									? '상세 화면의 한국어 장소명을 복사해 지도 앱에 붙여 넣어 보세요.'
									: 'Copy the Korean name from a place page and paste it into your map app.'}
							</p>
						</section>
					) : (
						<>
							{view === 'itineraries' && (
								<h2>
									{ko
										? '해운대 나들이 · 청사포 산책 후 전통시장'
										: 'Haeundae outing · Harbor walk, then market snacks'}
								</h2>
							)}
							<div className='cards'>
								{places
									.filter(
										(p) =>
											(!area || area === p.region[0]) &&
											(view !== 'itineraries' ||
												p.region[0] === 'Haeundae') &&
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
												{ko ? p.korean : p.name}{' '}
												<span aria-hidden='true'>↗</span>
											</h2>
											<p>
												{view === 'transit'
													? p.directions[i]
													: p.intro[i]}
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
