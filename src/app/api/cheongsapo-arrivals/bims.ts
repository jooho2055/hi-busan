import { XMLParser } from 'fast-xml-parser';
import type { Arrival } from '../../blueline/arrival-clock';

export const stop = { bstopid: '186130103', lineid: '5290902000' };
const parser = new XMLParser({ parseTagValue: false, processEntities: false });
type Row = Record<string, string>;

function numberField(value?: string) {
	return value && /^\d+$/.test(value) ? Number(value) : null;
}

export function readBims(xml: string): Arrival[] {
	const data = parser.parse(xml, true)?.response;
	if (data?.header?.resultCode !== '00' || data.body?.items == null)
		throw new Error('Invalid BIMS response');
	const item = data.body.items.item;
	if (!item && (data.body.items === '' || data.body.totalCount === '0')) return [];
	const rows: Row[] = Array.isArray(item) ? item : [item];
	const row = rows.find((r) => r?.bstopid === stop.bstopid && r.lineid === stop.lineid);
	if (!row) throw new Error('Unexpected BIMS stop or route');
	const arrivals: Arrival[] = [];
	for (const slot of [1, 2]) {
		const value = row['min' + slot];
		const minutes = numberField(value);
		const state =
			minutes !== null
				? 'estimate'
				: value === '운행대기'
					? 'waiting'
					: value === '운행종료'
						? 'ended'
						: value === '곧 도착' || value === '곧도착'
							? 'soon'
							: null;
		if (!state) continue;
		const car = row['carno' + slot];
		arrivals.push({
			state,
			minutes,
			stopsAway: numberField(row['station' + slot]),
			vehicle: car?.match(/\d{4}$/)?.[0] ?? null,
		});
	}
	return arrivals;
}
