export type Arrival = {
	state: 'estimate' | 'waiting' | 'ended' | 'soon';
	minutes: number | null;
	stopsAway: number | null;
	vehicle: string | null;
};
type Estimate = Arrival & { firstSeen: number };
export type Snapshot = { arrivals: Estimate[]; receivedAt: number };
export const refreshMs = 20_000;

export function mergeArrivals(
	previous: Snapshot | null,
	rows: Arrival[],
	now: number,
): Snapshot {
	const unmatched = [...(previous?.arrivals ?? [])];
	const arrivals = rows.map((row) => {
		const index = unmatched.findIndex(
			(old) =>
				old.vehicle === row.vehicle &&
				old.state === row.state &&
				old.minutes === row.minutes &&
				old.stopsAway === row.stopsAway,
		);
		if (index >= 0) return unmatched.splice(index, 1)[0];
		return { ...row, firstSeen: now };
	});
	return { arrivals, receivedAt: now };
}

// BIMS reports whole minutes. Never invent seconds between observations.
export function arrivalDisplay(row: Estimate, now: number) {
	if (row.state === 'waiting' || row.state === 'ended') return row.state;
	if (now - row.firstSeen >= 120_000) return 'stale';
	if (row.state === 'soon' || row.stopsAway === 0 || row.minutes === 0) return 'soon';
	return row.minutes;
}
