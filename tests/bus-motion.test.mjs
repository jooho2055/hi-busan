import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRoute, updateTrack } from '../src/app/blueline/bus-motion.ts';
import { jangsanBoarding, villageStops } from '../src/data/haeundae-2-stops.ts';
import { haeundaeTwo, sharedRoads, stopVertices } from '../src/data/haeundae-2.ts';

const start = [35.16, 129.16];
const corner = [35.161, 129.16];
const end = [35.161, 129.164];
const route = makeRoute([start, corner, end, corner, start], [0, 1, 2, 3, 4]);
const gps = (offset, seconds, stopIndex = 1) => ({
	vehicle: '1226',
	point: route.at(offset),
	reported: seconds * 1000,
	stopIndex,
});
const first = updateTrack(route, undefined, gps(0, 0), 0);
const moving = updateTrack(route, first, gps(80, 10), 11000);

test('a bend without a stop follows the measured speed and respects the time limit', () => {
	const open = makeRoute([start, corner, end], [0, 2]);
	const seed = updateTrack(open, undefined, gps(0, 0), 0);
	const run = updateTrack(open, seed, gps(80, 10), 11000);
	assert.ok(Math.abs(run.speed - 8) < 0.01);
	assert.deepEqual(run.at(11000).point, start);
	assert.equal(run.at(12500).point[1], start[1]);
	assert.equal(run.at(22000).point[0], corner[0]);
	let previous = 0;
	for (let time = 11100; time < 40000; time += 100) {
		const { offset } = run.at(time);
		assert.ok(offset > previous);
		previous = offset;
	}
	assert.ok(previous <= 200);
	assert.deepEqual(run.at(40000), run.at(62000));
});
test('a stop on the bend prevents passing the platform until there is departure evidence', () => {
	const platform = route.locate(gps(111, 10));
	let before = 0;
	for (let t = 11000; t < 40000; t += 100) {
		const { offset } = moving.at(t);
		assert.ok(offset >= before && offset <= platform + 0.001);
		before = offset;
	}
	assert.ok(Math.abs(before - platform) < 0.01);
	const atStop = updateTrack(route, moving, gps(113, 20, 2), 21000);
	assert.equal(atStop.speed, 0);
	assert.deepEqual(atStop.at(30000).point, gps(113, 20, 2).point);
	const leaving = updateTrack(route, atStop, gps(155, 30, 2), 31000);
	assert.ok(leaving.at(38000).offset > 155);
});
test('forward bearing follows the bend and reverses on the inbound side', () => {
	assert.ok(Math.abs(route.bearing(50)) < 0.01);
	assert.ok(Math.abs(route.bearing(150) - Math.PI / 2) < 0.01);
	assert.ok(Math.abs(route.bearing(route.end - 150) + Math.PI / 2) < 0.01);
});
test('every platform belongs to the correct directional leg of the bus route', () => {
	const line = makeRoute(haeundaeTwo, stopVertices, villageStops);
	assert.equal(villageStops.length, 50);
	assert.equal(new Set(villageStops.map((s) => s.id)).size, 50);
	assert.equal(villageStops[42].id, '186130103');
	assert.equal(villageStops[42].point, jangsanBoarding);
	assert.notDeepEqual(villageStops[7].point, jangsanBoarding);
	let last = -1;
	for (const [i, stop] of villageStops.entries()) {
		const offset = line.locate({ ...gps(0, 0, i + 1), point: stop.point });
		assert.ok(Number.isFinite(offset) && offset > last, stop.name);
		const { platform } = line.platformAt(offset - 1);
		assert.ok(Math.abs(platform - offset) < 1, stop.name);
		if (i > 0) {
			const incoming = line.locate({ ...gps(0, 0, i), point: stop.point });
			assert.ok(
				Number.isFinite(incoming) && Math.abs(incoming - offset) < 1,
				stop.name,
			);
		}
		last = offset;
	}
});
test('a repeated or out-of-order report cannot reset the clock or restart the bus', () => {
	assert.equal(updateTrack(route, moving, gps(80, 10), 24000), moving);
	assert.equal(updateTrack(route, moving, gps(50, 6), 24000), moving);
});
test('a fresh report starts from the displayed position, even when ahead', () => {
	for (const position of [130, 190]) {
		const next = updateTrack(route, moving, gps(position, 20, 2), 21000);
		assert.deepEqual(next.at(21000), moving.at(21000));
		assert.ok(next.at(21001).offset - moving.at(21000).offset < 0.1);
		let last = next.at(21000).offset;
		for (let time = 21100; time < 50000; time += 100) {
			const { offset } = next.at(time);
			assert.ok(offset > last);
			last = offset;
		}
	}
});
test('stationary, implausible, stale or unmatched reports do not simulate travel', () => {
	for (const report of [
		gps(80, 20),
		gps(82, 20),
		gps(60, 20),
		gps(170, 12, 2),
		gps(100, 80),
		{ ...gps(100, 20), stopIndex: undefined },
		{ ...gps(100, 20), point: [35.23, 129.1] },
	]) {
		const next = updateTrack(route, moving, report, report.reported + 1000);
		assert.equal(next.speed, 0);
		assert.deepEqual(next.at(report.reported + 12000).point, report.point);
	}
	assert.equal(updateTrack(route, first, gps(80, 10), 40000).speed, 0);
});
test('opposite stops on the same road resolve to different distances and respect the terminal', () => {
	const a = route.locate(gps(50, 0, 1));
	const b = route.locate(gps(50, 0, 4));
	assert.ok(Math.abs(a + b - route.end) < 0.001);
	const inbound = updateTrack(route, undefined, gps(route.end - 105, 0, 4), 0);
	const next = updateTrack(route, inbound, gps(route.end - 25, 10, 4), 11000);
	assert.ok(next.speed > 0);
	assert.deepEqual(next.at(35000).point, start);
});
test('all BIMS stop vertices and intermediate route points remain reachable in order', () => {
	const line = makeRoute(haeundaeTwo, stopVertices, villageStops);
	assert.equal(stopVertices.length, 50);
	assert.equal(stopVertices.at(-1), haeundaeTwo.length - 1);
	let stop = 1;
	for (const [i, point] of haeundaeTwo.entries()) {
		if (i === stopVertices[stop]) stop++;
		const offset = line.locate({ ...gps(0, 0, stop), point });
		assert.ok(Number.isFinite(offset));
		const rendered = line.at(offset);
		assert.ok(Math.hypot(point[0] - rendered[0], point[1] - rendered[1]) < 1e-8);
	}
});

test('two fresh fixes near one platform distinguish dwell from a duplicate and departure', () => {
	const arrived = updateTrack(route, moving, gps(110, 18), 18500);
	assert.notEqual(arrived.motion, 'stopped');
	assert.equal(updateTrack(route, arrived, gps(110, 18), 25500), arrived);
	const dwell = updateTrack(route, arrived, gps(112, 25, 2), 25500);
	assert.equal(dwell.motion, 'stopped');
	assert.deepEqual(dwell.at(40000).point, gps(112, 25, 2).point);
	const drift = updateTrack(route, dwell, gps(118, 31, 2), 31500);
	assert.equal(drift.motion, 'stopped');
	assert.equal(drift.speed, 0);
	const leave = updateTrack(route, dwell, gps(125, 30, 2), 30500);
	assert.equal(leave.motion, 'departing');
	assert.deepEqual(leave.at(30500), dwell.at(30500));
	assert.ok(leave.at(32500).offset > 125);
	assert.ok(leave.at(32500).offset < 133);
});

test('sustained speed allows a short pass, braking and one interval do not', () => {
	const through = updateTrack(route, moving, gps(104, 13), 13500);
	assert.equal(through.motion, 'passing');
	assert.ok(through.at(16500).offset > 111);
	assert.ok(through.at(43000).offset <= 146.001);
	assert.deepEqual(through.at(43000), through.at(60000));
	const single = updateTrack(route, first, gps(104, 13), 13500);
	assert.equal(single.motion, 'approaching');
	assert.ok(single.at(43000).offset <= 111.001);
	const braking = updateTrack(route, moving, gps(104, 17), 17500);
	assert.equal(braking.speed, 0);
	assert.deepEqual(braking.at(30000).point, gps(104, 17).point);
	const stopped = updateTrack(route, through, gps(110, 19), 19500);
	assert.equal(stopped.motion, 'stopped');
	assert.deepEqual(stopped.at(32000).point, gps(110, 19).point);
});

test('a pass cannot cross a second platform or continue around the terminal', () => {
	const close = makeRoute([start, corner, route.at(130), end], [0, 1, 2, 3]);
	const seed = updateTrack(close, undefined, gps(0, 0), 0);
	const approach = updateTrack(close, seed, gps(80, 10), 11000);
	const pass = updateTrack(close, approach, gps(104, 13), 13500);
	assert.equal(pass.motion, 'passing');
	assert.ok(pass.at(43000).offset <= 130.001);
	const last = makeRoute([start, corner], [0, 1]);
	const initial = updateTrack(last, undefined, gps(0, 0), 0);
	const inbound = updateTrack(last, initial, gps(80, 10), 11000);
	const terminal = updateTrack(last, inbound, gps(104, 13), 13500);
	assert.notEqual(terminal.motion, 'passing');
	assert.deepEqual(terminal.at(43000).point, corner);
});

test('a new fix beyond a bend catches up along the road without cutting across', () => {
	const open = makeRoute([start, corner, end], [0, 2]);
	const seed = updateTrack(open, undefined, gps(90, 0), 0);
	const turning = updateTrack(open, seed, gps(130, 5), 5500);
	assert.deepEqual(turning.at(5500), seed.at(5500));
	assert.ok(turning.at(7500).offset >= 130);
	let last = 90;
	for (let t = 5550; t <= 35000; t += 50) {
		const { offset, point } = turning.at(t);
		assert.ok(offset >= last && offset <= 250);
		assert.ok(point[0] === corner[0] || point[1] === start[1]);
		last = offset;
	}
});

test('short reports accumulate dwell time only while near the same position', () => {
	const initial = updateTrack(route, undefined, gps(101, 0), 0);
	const next = updateTrack(route, initial, gps(105, 3), 3000);
	assert.equal(next.motion, 'unknown');
	const waiting = updateTrack(route, next, gps(104, 6), 6000);
	assert.equal(waiting.motion, 'stopped');
	const crawling = updateTrack(route, next, gps(112, 6, 2), 6000);
	assert.notEqual(crawling.motion, 'stopped');
});

test('one departure fix allows a short roll without coasting away during silence', () => {
	const ready = updateTrack(route, undefined, gps(111, 0, 2), 0);
	const pullingOut = updateTrack(route, ready, gps(127, 4, 2), 4500);
	assert.equal(pullingOut.motion, 'departing');
	assert.ok(pullingOut.at(7000).offset > 127);
	assert.ok(pullingOut.at(34000).offset <= 159.001);
	const continuing = updateTrack(route, pullingOut, gps(160, 9, 2), 9500);
	assert.ok(continuing.at(16000).offset > 180);
});

test('display lanes follow right-hand traffic through bends and join one-way roads without reversing', () => {
	const road = makeRoute(haeundaeTwo, stopVertices, villageStops);
	for (const zoom of [13, 14, 15, 16, 17, 18, 19, 20, 21]) {
		const lane = road.display(zoom, sharedRoads);
		assert.ok(lane.arrows.length > 0);
		assert.deepEqual(lane.points[198], haeundaeTwo[198]);
		let sequence = 1;
		for (let i = 1; i < haeundaeTwo.length; i++) {
			if (i === stopVertices[sequence]) sequence++;
			const a = haeundaeTwo[i - 1],
				b = haeundaeTwo[i];
			const p = lane.points[i - 1],
				q = lane.points[i];
			const forward =
				(b[0] - a[0]) * (q[0] - p[0]) * 111 ** 2 +
				(b[1] - a[1]) * (q[1] - p[1]) * 91 ** 2;
			assert.ok(forward > 0, 'reverse at ' + i + ' zoom ' + zoom);
			const offset = road.locate({ point: b, stopIndex: sequence });
			const pin = lane.position(offset);
			assert.ok(Math.hypot(pin[0] - q[0], pin[1] - q[1]) < 1e-8, 'marker at ' + i);
		}
		// Shared vertices near Songnim Mart and the bend by Geomijul Park.
		for (const [i, j] of [
			[92, 282],
			[43, 333],
		]) {
			const a = haeundaeTwo[i],
				b = haeundaeTwo[i + 1];
			const right = (p) =>
				(b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
			assert.ok(right(lane.points[i]) > 0);
			assert.ok(right(lane.points[j]) < 0);
		}
	}
});
