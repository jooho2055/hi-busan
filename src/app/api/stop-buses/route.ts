import { busRoutes } from '../../../data/bus-routes';
import { readStopLines, type StopLine } from '../cheongsapo-arrivals/bims';

const cache = new Map<string, { expires: number; lines: Promise<StopLine[]> }>();

async function load(id: string, serviceKey: string) {
	const url = new URL('https://apis.data.go.kr/6260000/BusanBIMS/stopArrByBstopid');
	url.search = new URLSearchParams({
		serviceKey,
		bstopid: id,
		numOfRows: '100',
		pageNo: '1',
	}).toString();
	const response = await fetch(url, {
		signal: AbortSignal.timeout(8000),
		cache: 'no-store',
		redirect: 'error',
	});
	if (!response.ok) throw new Error('Stop service unavailable');
	return readStopLines(await response.text(), id);
}

export async function GET(request: Request) {
	const id = new URL(request.url).searchParams.get('id');
	if (!id || !busRoutes.some((route) => route.stops.some((stop) => stop.id === id)))
		return Response.json({ state: 'invalid' }, { status: 400 });
	const key = process.env.BIMS_API_KEY || process.env.TAGO_ARRIVAL_API_KEY;
	if (!key) return Response.json({ state: 'unconfigured' }, { status: 503 });
	// Only known platforms can populate the cache. Share in-flight requests too.
	let entry = cache.get(id);
	if (!entry || Date.now() >= entry.expires) {
		entry = { expires: Date.now() + 20000, lines: load(id, key) };
		cache.set(id, entry);
	}
	try {
		return Response.json(
			{ lines: await entry.lines },
			{ headers: { 'Cache-Control': 'no-store' } },
		);
	} catch {
		return Response.json({ state: 'unavailable' }, { status: 502 });
	}
}
