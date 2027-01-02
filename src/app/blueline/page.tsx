import { readLanguage } from '../../data/languages';

import { SiteHeader } from '../site-header';
import { StationPlanner } from './station-planner';
import './stations.css';

export default async function BluelinePage({ searchParams }: PageProps<'/blueline'>) {
	const params = await searchParams;
	const lang = readLanguage(params.lang);
	const liveMap = params.map === 'live';
	const debug = process.env.NODE_ENV === 'development' && params.debug === '1';
	return (
		<main className='shell station-shell' lang={lang}>
			<SiteHeader path='/blueline' view='transit' lang={lang} />
			<StationPlanner
				key={liveMap ? 'live' : 'planner'}
				initialLive={liveMap}
				lang={lang}
				debug={debug}
			/>
		</main>
	);
}
