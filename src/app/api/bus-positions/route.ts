import { stop } from '../cheongsapo-arrivals/bims';
import { cachePositions, readPositions } from './positions';

const positions = cachePositions(async () => {
	const key = process.env.BIMS_API_KEY || process.env.TAGO_ARRIVAL_API_KEY;
	if (!key) throw new Error('Missing BIMS key');
	const url = new URL('https://apis.data.go.kr/6260000/BusanBIMS/busInfoByRouteId');
	url.search = new URLSearchParams({ serviceKey: key, lineid: stop.lineid }).toString();
	const response = await fetch(url, {
		cache: 'no-store',
		redirect: 'error',
		signal: AbortSignal.timeout(4500),
	});
	if (!response.ok) throw new Error('BIMS unavailable');
	const xml = await response.text();
	return readPositions(xml, Date.now());
});

export async function GET() {
	const headers = { 'Cache-Control': 'no-store' };
	try {
		const { result, expires } = positions();
		const rows = await result;
		const now = Date.now();
		return Response.json(
			{
				now,
				refreshIn: Math.max(250, expires - now),
				buses: rows.filter((bus) => now - bus.reported < 60000),
			},
			{ headers },
		);
	} catch {
		return Response.json({ state: 'unavailable' }, { headers, status: 502 });
	}
}
