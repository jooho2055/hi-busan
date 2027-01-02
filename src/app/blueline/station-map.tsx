'use client';

import dynamic from 'next/dynamic';
import { MapProvider } from '../map-provider';
import type { Language } from '../../data/languages';
import type { Point, Station, WalkRoute } from '../../data/stations';
import { stationText as t } from '../../data/stations';
import NaverMap from './naver-map';

export type StationMapProps = {
	lang: Language;
	showBuses: boolean;
	busNumber: string;
	onBusChange: (number: string) => void;
	station: Station;
	onSelect: (station: Station) => void;
	route: WalkRoute | null;
	live: Point | null;
	start: Point | null;
};

const LeafletMap = dynamic(() => import('./leaflet-map'), {
	ssr: false,
	loading: () => <div className='station-map station-loading' />,
});

export default function StationMap(props: StationMapProps) {
	return (
		<MapProvider
			lang={props.lang}
			loading={<div className='station-map station-loading' aria-busy='true' />}
			fallback={
				<>
					{props.showBuses && (
						<p className='station-notice'>{t.liveError[props.lang]}</p>
					)}
					<LeafletMap {...props} />
				</>
			}
		>
			<NaverMap {...props} />
		</MapProvider>
	);
}
