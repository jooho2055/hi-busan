import { busRoutes, type BusRoute } from '../../../data/bus-routes';
import { cachePositions, readPositions } from './positions';

async function load(route: BusRoute) {
	const key = process.env.BIMS_API_KEY || process.env.TAGO_ARRIVAL_API_KEY;
	if (!key) throw new Error('Missing BIMS key');
	const url = new URL('https://apis.data.go.kr/6260000/BusanBIMS/busInfoByRouteId');
	url.search = new URLSearchParams({
		serviceKey: key,
		lineid: route.id,
	}).toString();
	const response = await fetch(url, {
		cache: 'no-store',
		redirect: 'error',
		signal: AbortSignal.timeout(4500),
	});
	if (!response.ok) throw new Error('BIMS unavailable');
	const xml = await response.text();
	return readPositions(xml, Date.now(), route.stops.length);
}

const positions = new Map(
	busRoutes.map((route) => [route.id, cachePositions(() => load(route))] as const),
);

export async function GET(request: Request) {
	const id = new URL(request.url).searchParams.get('line') ?? busRoutes[0].id;
	const lookup = positions.get(id);
	if (!lookup) return Response.json({ state: 'invalid' }, { status: 400 });
	const headers = { 'Cache-Control': 'no-store' };
	try {
		const { result, expires } = lookup();
		const rows = await result;
		const now = Date.now();
		return Response.json(
			{
				now,
				refreshIn: rows.length ? Math.max(250, expires - now) : 15000,
				buses: rows.filter((bus) => now - bus.reported < 60000),
			},
			{ headers },
		);
	} catch {
		return Response.json({ state: 'unavailable' }, { headers, status: 502 });
	}
}
