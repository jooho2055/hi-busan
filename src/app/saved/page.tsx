import { readLanguage } from '../../data/languages';
import { SiteHeader } from '../site-header';
import { SavedPlaces } from './saved-places';
import { navigation } from '../navigation';

export default async function Saved({ searchParams }: PageProps<'/saved'>) {
	const lang = readLanguage((await searchParams).lang);
	return (
		<main className='shell' lang={lang}>
			<SiteHeader lang={lang} path='/saved' />
			<section className='copy'>
				<h1>{navigation[lang][3]}</h1>
				<SavedPlaces lang={lang} />
			</section>
		</main>
	);
}
