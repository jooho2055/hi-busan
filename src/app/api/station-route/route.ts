import { stations, transfers, type Point, type WalkRoute } from '../../../data/stations';

type Step = {
	name: string;
	distance: number;
	maneuver: { type: string; modifier?: string };
};
let lastQuery = 0;
export async function POST(request: Request) {
	const input = await request.json().catch(() => null);
	const station = stations.find((item) => item.id === input?.station);
	const from: Point = input?.from;
	if (
		!station ||
		!['walk', 'bus'].includes(input.mode) ||
		!Array.isArray(from) ||
		from.length !== 2 ||
		!from.every(Number.isFinite)
	) {
		return Response.json({ error: 'invalid' }, { status: 400 });
	}
	const [lat, lon] = from;
	if (lat < 34.9 || lat > 35.45 || lon < 128.75 || lon > 129.35) {
		return Response.json({ error: 'range' }, { status: 422 });
	}
	const [endLat, endLon] =
		input.mode === 'bus' ? transfers[station.id].point : station.point;
	if (Math.abs(lat - endLat) < 0.00012 && Math.abs(lon - endLon) < 0.00012) {
		return Response.json({ line: [from], meters: 0, minutes: 0, steps: [] });
	}
	// The public FOSSGIS instance allows one request per second.
	if (Date.now() - lastQuery < 1000)
		return Response.json(
			{ error: 'busy' },
			{ status: 429, headers: { 'Retry-After': '1' } },
		);
	lastQuery = Date.now();
	try {
		const coords =
			lon.toFixed(5) + ',' + lat.toFixed(5) + ';' + endLon + ',' + endLat;
		const url = new URL(
			'https://routing.openstreetmap.de/routed-foot/route/v1/foot/' + coords,
		);
		url.search = 'overview=full&geometries=geojson&steps=true&radiuses=120;120';
		const response = await fetch(url, {
			signal: AbortSignal.any([request.signal, AbortSignal.timeout(12000)]),
			cache: 'no-store',
			headers: {
				'User-Agent': 'HiBusan-local-preview/1.0 (github.com/jooho2055/hi-busan)',
			},
		});
		if (!response.ok) throw Error('walk');
		const body = await response.json();
		const route = body.routes?.[0];
		if (body.code !== 'Ok' || !route?.geometry?.coordinates?.length)
			throw Error('walk');
		const steps: WalkRoute['steps'] = route.legs[0].steps.map((step: Step) => {
			const modifier = step.maneuver.modifier ?? '';
			const turn =
				step.maneuver.type === 'arrive'
					? 'arrive'
					: modifier.includes('left')
						? 'left'
						: modifier.includes('right')
							? 'right'
							: 'straight';
			return { turn, street: step.name, meters: Math.round(step.distance) };
		});
		const result: WalkRoute = {
			line: route.geometry.coordinates.map(([x, y]: [number, number]) => [y, x]),
			meters: Math.round(route.distance),
			minutes: Math.ceil(route.duration / 60),
			steps,
		};
		return Response.json(result, { headers: { 'Cache-Control': 'no-store' } });
	} catch {
		return Response.json({ error: 'route' }, { status: 503 });
	}
}
