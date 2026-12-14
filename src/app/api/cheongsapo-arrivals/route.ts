export async function GET() {
	const key = process.env.TAGO_ARRIVAL_API_KEY;
	if (!key) return Response.json({ state: 'unconfigured' }, { status: 503 });

	const url = new URL(
		'https://apis.data.go.kr/1613000/ArvlInfoInqireService/getSttnAcctoSpcifyRouteBusArvlPrearngeInfoList',
	);
	url.search = new URLSearchParams({
		serviceKey: key,
		cityCode: '21',
		nodeId: 'BSB186130103',
		routeId: 'BSB5290902000',
		_type: 'json',
		numOfRows: '10',
	}).toString();

	try {
		const response = await fetch(url, {
			signal: AbortSignal.timeout(8000),
			next: { revalidate: 20 },
		});
		if (!response.ok) throw new Error('Arrival service unavailable');
		const { response: data } = await response.json();
		if (String(data?.header?.resultCode).padStart(2, '0') !== '00')
			throw new Error('Arrival request failed');
		const item = data.body?.items?.item;
		const rows = Array.isArray(item) ? item : item ? [item] : [];
		const minutes = rows
			.filter(
				(row) =>
					row.nodeid === 'BSB186130103' &&
					row.routeid === 'BSB5290902000' &&
					(typeof row.arrtime === 'number' || /^\d+$/.test(row.arrtime)),
			)
			.map((row) => Number(row.arrtime))
			.filter((seconds) => Number.isFinite(seconds) && seconds >= 0)
			.sort((first, second) => first - second)
			.slice(0, 2)
			.map((seconds) => Math.ceil(seconds / 60));
		return Response.json({ state: 'ok', minutes });
	} catch {
		return Response.json({ state: 'unavailable' }, { status: 502 });
	}
}
