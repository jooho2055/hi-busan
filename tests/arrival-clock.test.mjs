import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergeArrivals, arrivalDisplay } from '../src/app/blueline/arrival-clock.ts';
import { readBims, readStopLines } from '../src/app/api/cheongsapo-arrivals/bims.ts';

const xml = (fields = '') =>
	`<response><header><resultCode>00</resultCode></header><body><items><item><bstopid>186130103</bstopid><lineid>5290902000</lineid>${fields}</item></items></body></response>`;
const first = '<min1>2</min1><station1>2</station1><carno1>1250</carno1>';
const start = mergeArrivals(null, readBims(xml(first)), 0);
test('BIMS live sample keeps reported minutes until next estimate', () => {
	assert.deepEqual(readBims(xml(first)), [
		{ state: 'estimate', minutes: 2, stopsAway: 2, vehicle: '1250' },
	]);
	assert.equal(arrivalDisplay(start.arrivals[0], 45000), 2);
});
test('no predictions does not imply end of service', () => {
	assert.deepEqual(readBims(xml()), []);
	assert.deepEqual(readBims(xml().replace(/<item>.*<\/item>/, '')), []);
});
test('reject errors, wrong direction and broken XML', () => {
	for (const s of [
		xml().replace('00<', '99<'),
		xml().replace('186130103', '186920303'),
		xml().slice(0, -10),
	])
		assert.throws(() => readBims(s));
});
test('waiting and end of service are explicit', () => {
	assert.deepEqual(
		readBims(xml('<min1>운행대기</min1><min2>운행종료</min2>')).map((x) => x.state),
		['waiting', 'ended'],
	);
});
test('two buses, leading zeros and arrival imminent', () => {
	const data = mergeArrivals(
		null,
		readBims(
			xml(
				first.replace('<station1>2', '<station1>0') +
					'<min2>12</min2><carno2>0123</carno2>',
			),
		),
		0,
	);
	assert.equal(arrivalDisplay(data.arrivals[0], 0), 'soon');
	assert.equal(data.arrivals[1].vehicle, '0123');
	assert.equal(data.arrivals[1].minutes, 12);
});
test('repeated estimates expire independently by vehicle', () => {
	const again = mergeArrivals(start, readBims(xml(first)), 100000);
	assert.equal(arrivalDisplay(again.arrivals[0], 120000), 'stale');
	const changed = mergeArrivals(
		start,
		readBims(xml(first.replace('1250', '1226'))),
		100000,
	);
	assert.equal(arrivalDisplay(changed.arrivals[0], 120000), 2);
});

test('stop lookup keeps routes without predictions and excludes the opposite platform', () => {
	const body = xml('<lineno>해운대구2</lineno>' + first).replace(
		'</items>',
		`
 <item><bstopid>186130103</bstopid><lineid>5290910000</lineid><lineno>해운대구10</lineno></item>
 <item><bstopid>186920303</bstopid><lineid>7</lineid><lineno>7</lineno></item></items>`,
	);
	const lines = readStopLines(body, '186130103');
	assert.deepEqual(
		lines.map((line) => line.name),
		['해운대구2', '해운대구10'],
	);
	assert.equal(lines[0].arrivals[0].vehicle, '1250');
	assert.deepEqual(lines[1].arrivals, []);
});
