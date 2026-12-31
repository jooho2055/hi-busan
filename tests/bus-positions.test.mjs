import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cachePositions, readPositions } from '../src/app/api/bus-positions/positions.ts';

const now = Date.parse('2026-12-31T00:00:10+09:00');
const xml = (items) =>
	`<response><header><resultCode>00</resultCode></header><body><items>${items}</items></body></response>`;
const row = (time, lat = 35.16) =>
	`<item><carno>70아1250</carno><gpsym>${time}</gpsym><lat>${lat}</lat><lin>129.17</lin></item>`;

test('Korean midnight rollover and freshest report per vehicle', () => {
	assert.deepEqual(
		readPositions(xml(row('235958') + row('000001') + row('235959')), now),
		[{ vehicle: '1250', point: [35.16, 129.17], reported: now - 9000 }],
	);
	assert.equal(readPositions(xml(row('235911')), now)[0].reported, now - 59000);
});
test('hide stale GPS, missing fields, invalid clocks and off-route coordinates', () => {
	assert.deepEqual(
		readPositions(
			xml(
				row('235910') +
					row('246000') +
					row('000000', 0) +
					'<item><nodeid>42</nodeid></item>',
			),
			now,
		),
		[],
	);
	assert.throws(() => readPositions('<response/>', now));
});
test('share concurrent requests and refresh at three seconds', async (t) => {
	t.mock.timers.enable({ apis: ['Date'], now });
	let calls = 0;
	const get = cachePositions(async () => {
		calls++;
		return [];
	});
	const { result: first, expires } = get();
	assert.equal(expires, now + 3000);
	assert.equal(get().result, first);
	await first;
	t.mock.timers.tick(2999);
	await get().result;
	assert.equal(calls, 1);
	t.mock.timers.tick(1);
	await get().result;
	assert.equal(calls, 2);
});

test('a slow request stays shared across the expiry boundary', async (t) => {
	t.mock.timers.enable({ apis: ['Date'], now });
	const { promise, resolve } = Promise.withResolvers();
	const get = cachePositions(() => promise);
	const { result } = get();
	t.mock.timers.tick(3200);
	assert.equal(get().result, result);
	resolve([]);
	await result;
	assert.notEqual(get().result, result);
});

test('retain the BIMS stop sequence to distinguish route directions', () => {
	const report = row('000001').replace('<item>', '<item><bstopidx>43</bstopidx>');
	assert.equal(readPositions(xml(report), now)[0].stopIndex, 43);
});
