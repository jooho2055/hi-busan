import { readLanguage } from '../../data/languages';
import { stationText } from '../../data/stations';
import { SiteHeader } from '../site-header';
import { StationPlanner } from './station-planner';
import './stations.css';

export default async function BluelinePage({ searchParams }: PageProps<'/blueline'>) {
	const lang = readLanguage((await searchParams).lang);
	return (
		<main className='shell station-shell' lang={lang}>
			<SiteHeader path='/blueline' view='transit' lang={lang} />
			<div className='station-hero'>
				<p>{stationText.park[lang]}</p>
				<h1>{stationText.title[lang]}</h1>
			</div>
			<StationPlanner lang={lang} />
		</main>
	);
}
