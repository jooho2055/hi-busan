import type { Point } from '../../data/stations';
import type { Bus } from '../api/bus-positions/positions';

const north = 111000;
const east = 91000;
function distance(a: Point, b: Point) {
	return Math.hypot((a[0] - b[0]) * north, (a[1] - b[1]) * east);
}

function between(a: Point, b: Point, k: number): Point {
	return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
}

// Distances increase from Cheongsapo through the turnaround and back.
// The stop sequence disambiguates overlapping outbound and inbound roads.
export function makeRoute(line: Point[], stops: number[], boarding?: { point: Point }[]) {
	const metres = [0];
	for (let i = 1; i < line.length; i++)
		metres.push(metres[i - 1] + distance(line[i - 1], line[i]));
	const end = metres[metres.length - 1];
	function at(offset: number, points = line) {
		if (offset <= 0) return points[0];
		if (offset >= end) return points[points.length - 1];
		let low = 0,
			high = line.length - 1;
		while (high - low > 1) {
			const mid = Math.floor((low + high) / 2);
			if (metres[mid] <= offset) low = mid;
			else high = mid;
		}
		return between(
			points[low],
			points[high],
			(offset - metres[low]) / (metres[high] - metres[low]),
		);
	}
	function project(point: Point, from: number, to: number) {
		let nearest = 32;
		let offset: number | null = null;
		for (let i = 1; i < line.length && metres[i - 1] <= to; i++) {
			if (metres[i] < from) continue;
			const a = line[i - 1],
				b = line[i];
			const dy = (b[0] - a[0]) * north,
				dx = (b[1] - a[1]) * east;
			const dot = (point[0] - a[0]) * north * dy + (point[1] - a[1]) * east * dx;
			const k = Math.max(0, Math.min(1, dot / (dx * dx + dy * dy)));
			const position = metres[i - 1] + k * (metres[i] - metres[i - 1]);
			if (position < from || position > to) continue;
			const error = distance(point, between(a, b, k));
			if (error < nearest) {
				nearest = error;
				offset = position;
			}
		}
		return offset;
	}
	// Project each curb onto its own leg of the road once, never across the return trip.
	const refs = stops.map((i) => metres[i]);
	const platforms = refs.map((ref, i) => {
		const point = boarding?.[i]?.point;
		if (!point || i === 0 || i === refs.length - 1) return ref;
		return project(point, refs[i - 1], refs[i + 1]) ?? ref;
	});
	function locate({ point, stopIndex }: Bus) {
		if (!stopIndex || stopIndex > stops.length) return null;
		// BIMS can change the stop index at the original location.
		const i = stopIndex - 1;
		const from = Math.min(refs[i], platforms[i]) - 45;
		const to =
			stopIndex === stops.length
				? end
				: Math.max(refs[i + 1], platforms[i + 1]) + 45;
		return project(point, from, to);
	}
	// The sequence is directional. Do not use the nearest stop across the road.
	function platformAt(offset: number) {
		const i = platforms.findIndex((p) => p >= offset - 15);
		return {
			platform: platforms[i] ?? end,
			following: platforms[i + 1] ?? end,
		};
	}
	// Clockwise from north. Average the tangent around a bend to avoid flicker.
	function bearing(offset: number, points = line) {
		const a = at(offset - 10, points),
			b = at(offset + 10, points);
		return Math.atan2((b[1] - a[1]) * east, (b[0] - a[0]) * north);
	}
	function bends(from: number, to: number) {
		const initial = bearing(from);
		for (let s = from + 10; s <= to; s += 10)
			if (Math.cos(bearing(s) - initial) < 0.82) return true;
		return false;
	}
	// Keep GPS matching and timing in the original distance coordinates. Both
	// the polyline and every frame use the same shifted vertices at each zoom.
	function display(zoom: number, shared: readonly (readonly [number, number])[]) {
		// Approximate Web Mercator ground resolution at Busan's latitude.
		const resolution = 128000 / 2 ** zoom;
		const width = zoom >= 17 ? 7 : zoom >= 15 ? 5 : 3;
		const shift = Math.min(36, Math.max(3, resolution * (width / 2 + 2.5)));
		const points = line.slice();
		for (const [first, last] of shared) {
			for (let i = first; i <= last; i++) {
				// Average the tangent over a longer distance at overview scale.
				const radius = Math.max(6, shift * 2);
				const a = at(Math.max(metres[first], metres[i] - radius));
				const b = at(Math.min(metres[last], metres[i] + radius));
				const length = distance(a, b);
				if (!length) continue;
				const dx = ((b[1] - a[1]) * east) / length;
				const dy = ((b[0] - a[0]) * north) / length;
				// Taper into the unshifted branches without reversing short segments.
				const before = metres[first - 1] ?? -Infinity;
				const after = metres[last + 1] ?? Infinity;
				const lateral = Math.min(
					shift,
					(metres[i] - before) * 0.6,
					(after - metres[i]) * 0.6,
				);
				points[i] = [
					line[i][0] - (dx * lateral) / north,
					line[i][1] + (dy * lateral) / east,
				];
			}
		}
		const position = (offset: number) => at(offset, points);
		const arrows = [];
		const spacing = 76 * resolution;
		for (let offset = spacing / 2; offset < end; offset += spacing) {
			const a = position(offset - 5 * resolution);
			const b = position(offset + 5 * resolution);
			if (distance(a, b) < 7 * resolution) continue;
			const angle = Math.atan2((b[1] - a[1]) * east, (b[0] - a[0]) * north);
			arrows.push({ point: position(offset), angle });
		}
		return {
			points,
			position,
			arrows,
			width,
			bearing: (offset: number) => bearing(offset, points),
		};
	}
	return { at, locate, end, platformAt, bearing, bends, display };
}

type Route = ReturnType<typeof makeRoute>;
type Frame = { point: Point; offset: number | null };
export type Track = {
	report: Bus;
	offset: number | null;
	speed: number;
	motion: 'unknown' | 'stopped' | 'approaching' | 'passing' | 'departing' | 'moving';
	dwell?: { report: Bus; offset: number };
	settling?: boolean;
	until: number;
	at: (time: number) => Frame;
};

// Apply a smooth brake over the last metres, reaching zero speed at the stop.
function approach(position: number, stop: number, range: number) {
	const remaining = stop - position;
	if (remaining >= range) return position;
	if (remaining <= -range) return stop;
	return stop - (remaining + range) ** 2 / (4 * range);
}

const horizon = 30;
const maxLead = 120;

// Keep the measured speed initially, then coast to a stop as the report ages.
// Integrating the deceleration curve avoids a sudden stop at the time limit.
function advance(seconds: number, speed: number) {
	const cruise = 12;
	const braking = horizon - cruise;
	const t = Math.max(0, Math.min(horizon, seconds));
	const slowing = Math.max(0, t - cruise);
	const free = speed * (t - (slowing * slowing) / (2 * braking));
	// Keep the measured speed through the first half of the distance budget.
	const halfway = maxLead / 2;
	return free <= halfway ? free : halfway * (1 + Math.tanh((free - halfway) / halfway));
}

export function updateTrack(
	route: Route,
	previous: Track | undefined,
	report: Bus,
	now: number,
): Track {
	if (previous?.report.vehicle !== report.vehicle) previous = undefined;
	if (previous && report.reported <= previous.report.reported) return previous;
	const offset = route.locate(report);
	const fixed: Track = {
		report,
		offset,
		speed: 0,
		motion: 'unknown',
		until: now,
		at: () => ({ point: report.point, offset }),
	};
	if (!previous || previous.offset === null || offset === null) return fixed;
	const elapsed = (report.reported - previous.report.reported) / 1000;
	const travelled = offset - previous.offset;
	const measured = travelled / elapsed;
	const age = (now - report.reported) / 1000;
	const { platform, following } = route.platformAt(offset);
	const remainingToStop = platform - offset;
	const displacement = distance(previous.report.point, report.point);
	// Compare a series of frequent fixes with one anchor so that slow motion
	// cannot accumulate into a false stop one small step at a time.
	if (
		age < horizon &&
		elapsed <= 30 &&
		Math.abs(remainingToStop) <= 15 &&
		Math.abs(previous.offset - platform) <= 15 &&
		Math.abs(travelled) <= 8 &&
		displacement <= 8
	) {
		const anchor = previous.dwell ?? {
			report: previous.report,
			offset: previous.offset,
		};
		if (
			Math.abs(offset - anchor.offset) <= 8 &&
			distance(anchor.report.point, report.point) <= 8
		) {
			fixed.dwell = anchor;
			if (report.reported - anchor.report.reported >= 5000)
				return { ...fixed, motion: 'stopped' };
		}
		return fixed;
	}
	if (
		elapsed < 2 ||
		elapsed > 60 ||
		age >= horizon ||
		travelled < 6 ||
		measured < 0.6 ||
		measured > 18 ||
		travelled > 450 ||
		displacement < 5
	)
		return fixed;

	const start = previous.at(now);
	if (start.offset === null) return fixed;
	const origin = start.offset;
	// A single fast approach can still end in a stop. Require two successive
	// moving intervals, without substantial braking, to coast across a platform.
	const passing =
		platform < route.end &&
		remainingToStop <= 20 &&
		elapsed <= 15 &&
		previous.speed >= 4 &&
		measured >= 6 &&
		measured >= previous.speed * 0.8;
	const previousStop = route.platformAt(previous.offset).platform;
	const departing =
		!passing &&
		previous.motion !== 'passing' &&
		(platform === previousStop || remainingToStop > 35) &&
		Math.abs(previous.offset - previousStop) <= 15 &&
		offset - previousStop >= 8 &&
		travelled >= 11 &&
		elapsed <= 25 &&
		measured >= 1.5;
	const motion = passing
		? 'passing'
		: departing
			? 'departing'
			: remainingToStop <= 35
				? 'approaching'
				: 'moving';
	const bend = route.bends(Math.min(origin, previous.offset), offset + 45);
	const responsive = bend || departing || passing;
	const weight = responsive ? 0.9 : 0.65;
	const speed = Math.min(
		14,
		previous.speed && !departing
			? weight * measured + (1 - weight) * previous.speed
			: measured,
	);
	// Limit an unconfirmed pass to a few seconds beyond the platform. Never
	// cross a second stop or the end of the route on the same observation.
	let stop = Math.max(offset, platform);
	if (passing) stop = Math.min(following, platform + Math.min(35, speed * 5));
	else if (departing && platform === previousStop) stop = following;
	else if (remainingToStop <= 15 && (measured < 2 || measured < previous.speed / 2))
		stop = offset;
	// One departure fix may be a brief roll forward in traffic. Start promptly,
	// but require another observation before continuing at full range.
	if (
		!passing &&
		Math.abs(previous.offset - previousStop) <= 15 &&
		offset > previousStop &&
		offset - previousStop <= 30
	)
		stop = Math.min(stop, offset + speed * 8);
	if (origin >= stop) return { ...fixed, motion };
	if (stop === offset) {
		// Finish the observed approach gently, then stay on the reported fix.
		const duration = Math.min(4000, (offset - origin) * 45, (horizon - age) * 1000);
		if (duration < 400) return fixed;
		const destination = route.at(offset);
		const source = route.at(origin);
		return {
			...fixed,
			motion,
			settling: true,
			until: now + duration,
			at(time) {
				if (time <= now) return start;
				if (time >= now + duration) return fixed.at(time);
				const progress = (time - now) / duration;
				const k = progress * progress * (3 - 2 * progress);
				const position = origin + (offset - origin) * k;
				const point = route.at(position);
				const lateral = between(
					[start.point[0] - source[0], start.point[1] - source[1]],
					[report.point[0] - destination[0], report.point[1] - destination[1]],
					k,
				);
				return {
					offset: position,
					point: [point[0] + lateral[0], point[1] + lateral[1]],
				};
			},
		};
	}
	const brakingRange = Math.min(stop - origin, speed * 2.5, 24);
	const gap = offset - origin;
	// If the prior prediction was ahead, let the new estimate catch up instead
	// of driving backwards. Large discrepancies reset to the reported position.
	if (gap < -Math.min(65, advance(15, speed))) return fixed;
	const initialLead = advance(age, speed);
	const error = gap + initialLead;
	const remaining = advance(horizon, speed) - initialLead;
	// Slow down proportionally if the next report landed behind the prediction.
	const pace = Math.max(0, 1 + Math.min(0, error) / remaining);
	if (pace === 0) return fixed;
	const smoothSeconds = Math.min(
		horizon - age,
		responsive
			? Math.min(6, Math.max(1.6, Math.abs(error) / 22))
			: Math.min(8, Math.max(3, Math.abs(error) / 15)),
	);
	const startPoint = route.at(origin);
	const until = report.reported + horizon * 1000;
	return {
		report,
		offset,
		speed,
		motion,
		until,
		at(time) {
			if (time <= now) return start;
			const seconds = (Math.min(time, until) - now) / 1000;
			const u = Math.min(1, seconds / smoothSeconds);
			const blend = u * u * (3 - 2 * u);
			const target = offset + advance(age + seconds, speed);
			const corrected =
				error < 0
					? origin + (target - offset - initialLead) * pace
					: target - (1 - blend) * error;
			const position = approach(Math.max(origin, corrected), stop, brakingRange);
			const point = route.at(position);
			// Fade the small lateral GPS error instead of snapping onto the road.
			const weight = Math.max(0, 1 - seconds / 2);
			return {
				offset: position,
				point: [
					point[0] + weight * (start.point[0] - startPoint[0]),
					point[1] + weight * (start.point[1] - startPoint[1]),
				],
			};
		},
	};
}
