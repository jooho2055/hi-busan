import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { LanguagePicker } from './language-picker';
import { readLanguage, copy, suffix } from '../data/languages';
import { BrandLogo } from './brand-logo';
import { Icon } from './ui-icon';
import './welcome.css';

export default async function Welcome({ searchParams }: PageProps<'/'>) {
	const params = await searchParams;
	const lang = readLanguage(params.lang);
	const t = copy[lang];
	const home = '/home' + suffix(lang);
	const preview = process.env.NODE_ENV === 'development' && params.welcome === '1';
	if (!preview && (await cookies()).has('hi-busan-visited')) redirect(home);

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
				<BrandLogo />
				<LanguagePicker lang={lang} />
			</header>
			<div className='welcome-copy'>
				<h1>
					{t.welcome}
					<br />
					{t.welcomeEnd}
				</h1>
				<form action={explore}>
					<button className='action action-light' type='submit'>
						{t.explore} <Icon name='arrow' />
					</button>
				</form>
			</div>
		</main>
	);
}
