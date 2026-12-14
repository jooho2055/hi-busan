import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { LanguagePicker } from './language-picker';
import { readLanguage, copy, suffix } from '../data/languages';
import { BrandLogo } from './brand-logo';

export default async function Welcome({ searchParams }: PageProps<'/'>) {
	const lang = readLanguage((await searchParams).lang);
	const t = copy[lang];
	const home = '/home' + suffix(lang);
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
		<main className='welcome' lang={lang}>
			<header>
				<span className='brand'>
					<BrandLogo />
				</span>
				<LanguagePicker lang={lang} />
			</header>
			<div className='welcome-copy'>
				<p>{t.country}</p>
				<h1>
					{t.welcome}
					<br />
					{t.welcomeEnd}
				</h1>
				<form action={explore}>
					<button type='submit'>
						{t.explore} <span aria-hidden='true'>→</span>
					</button>
				</form>
			</div>
		</main>
	);
}
