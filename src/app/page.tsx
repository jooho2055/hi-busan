import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { BrandLogo } from './brand-logo';

export default async function Welcome({ searchParams }: PageProps<'/'>) {
	const ko = (await searchParams).lang === 'ko';
	const home = ko ? '/home?lang=ko' : '/home';
	if ((await cookies()).has('hi-busan-visited')) redirect(home);

	async function explore() {
		'use server';
		(await cookies()).set('hi-busan-visited', '1', {
			path: '/',
			maxAge: 365 * 24 * 60 * 60,
			sameSite: 'lax',
			httpOnly: true,
		});
		redirect(home);
	}

	return (
		<main className='welcome' lang={ko ? 'ko' : 'en'}>
			<header>
				<span className='brand'>
					<BrandLogo />
				</span>
				<Link href={ko ? '/' : '/?lang=ko'} hrefLang={ko ? 'en' : 'ko'}>
					{ko ? 'English' : '한국어'}
				</Link>
			</header>
			<div className='welcome-copy'>
				<p>{ko ? '대한민국' : 'South Korea'}</p>
				<h1>
					{ko ? (
						<>
							부산에 오신 걸<br />
							환영해요.
						</>
					) : (
						<>
							Welcome to
							<br />
							Busan.
						</>
					)}
				</h1>
				<form action={explore}>
					<button type='submit'>
						{ko ? '부산 둘러보기' : 'Explore Busan'}{' '}
						<span aria-hidden='true'>→</span>
					</button>
				</form>
			</div>
		</main>
	);
}
