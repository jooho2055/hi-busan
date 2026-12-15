import { readBims, stop } from './bims';

export async function GET() {
	// Existing installations use the same data.go.kr key under its earlier name.
	const key = process.env.BIMS_API_KEY || process.env.TAGO_ARRIVAL_API_KEY;
	if (!key) return Response.json({ state: 'unconfigured' }, { status: 503 });
	const url = new URL(
		'https://apis.data.go.kr/6260000/BusanBIMS/busStopArrByBstopidLineid',
	);
	url.search = new URLSearchParams({ serviceKey: key, ...stop }).toString();
	try {
		const response = await fetch(url, {
			signal: AbortSignal.timeout(8000),
			cache: 'no-store',
			redirect: 'error',
		});
		if (!response.ok) throw new Error('Arrival service unavailable');
		return Response.json(
			{ state: 'ok', source: 'BIMS', arrivals: readBims(await response.text()) },
			{ headers: { 'Cache-Control': 'no-store' } },
		);
	} catch {
		return Response.json({ state: 'unavailable' }, { status: 502 });
	}
}
