import { XMLParser } from 'fast-xml-parser';
import type { Point } from '../../../data/stations';

export type Bus = { vehicle: string; point: Point; reported: number; stopIndex?: number };
const parser = new XMLParser({ parseTagValue: false, processEntities: false });
const day = 86400000;

export function readPositions(xml: string, now: number, stopCount = 50) {
	const data = parser.parse(xml, true)?.response;
	const items = data?.body?.items;
	if (data?.header?.resultCode !== '00' || items == null)
		throw new Error('Invalid BIMS response');
	const rows = Array.isArray(items.item) ? items.item : [items.item];
	const buses = new Map<string, Bus>();
	// gpsym is an undated HHmmss in Korea. A later clock time belongs to yesterday.
	const midnight = now - ((now + 9 * 3600000) % day);
	for (const row of rows) {
		const vehicle = row?.carno?.match?.(/\d{4}$/)?.[0];
		const clock = row?.gpsym;
		if (!vehicle || !/^([01]\d|2[0-3])[0-5]\d[0-5]\d$/.test(clock)) continue;
		const lat = Number(row.lat),
			lng = Number(row.lin);
		if (!(lat >= 35.1 && lat <= 35.25 && lng >= 129.1 && lng <= 129.25)) continue;
		let reported =
			midnight +
			1000 *
				(Number(clock.slice(0, 2)) * 3600 +
					Number(clock.slice(2, 4)) * 60 +
					Number(clock.slice(4)));
		if (reported > now) reported -= day;
		if (now - reported >= 60000 || (buses.get(vehicle)?.reported ?? 0) >= reported)
			continue;
		const bus: Bus = { vehicle, point: [lat, lng], reported };
		const index = Number(row.bstopidx);
		if (Number.isInteger(index) && index > 0 && index <= stopCount)
			bus.stopIndex = index;
		buses.set(vehicle, bus);
	}
	return [...buses.values()].sort((a, b) => a.vehicle.localeCompare(b.vehicle));
}

// Reuse one in-flight request even when BIMS takes longer than the poll interval.
export function cachePositions(load: () => Promise<Bus[]>) {
	let cached: Promise<Bus[]> | undefined;
	let expires = 0;
	let loading = false;
	return () => {
		const now = Date.now();
		if (!cached || (!loading && now >= expires)) {
			expires = now + 3000;
			loading = true;
			cached = load().finally(() => {
				loading = false;
			});
		}
		return { result: cached, expires };
	};
}
