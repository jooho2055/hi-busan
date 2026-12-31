// Orthographic view of a village bus. Rotate the 3D body, keeping the roof
// above the wheels and the route label upright for every heading.
type Vertex = [across: number, forward: number, height: number];

function busBody(degrees: number) {
	const angle = (degrees * Math.PI) / 180;
	const sin = Math.sin(angle),
		cos = Math.cos(angle);
	const project = ([x, y, z]: Vertex) => {
		const px = 22 + x * cos + y * sin;
		const py = 25 + (x * sin - y * cos) * 0.82 - z * 0.68;
		return px.toFixed(2) + ',' + py.toFixed(2);
	};
	const shapes: string[] = [];
	function face(fill: string, vertices: Vertex[], stroke = fill, width = 0.45) {
		shapes.push(
			`<polygon points="${vertices.map(project).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>`,
		);
	}
	const side = sin >= 0 ? 6 : -6;
	const nose = cos <= 0 ? 12 : -12;
	const front = nose > 0;
	function panel(y1: number, y2: number, z1: number, z2: number, color: string) {
		face(color, [
			[side, y1, z1],
			[side, y2, z1],
			[side, y2, z2],
			[side, y1, z2],
		]);
	}
	function end(x1: number, x2: number, z1: number, z2: number, color: string) {
		face(color, [
			[x1, nose, z1],
			[x2, nose, z1],
			[x2, nose, z2],
			[x1, nose, z2],
		]);
	}
	function roof(x1: number, x2: number, y1: number, y2: number, color: string) {
		face(color, [
			[x1, y1, 12],
			[x2, y1, 12],
			[x2, y2, 12],
			[x1, y2, 12],
		]);
	}
	// Tyres, panels and glazing on the visible side.
	for (const y of [-8, 8]) {
		const center = project([side, y, 2]).split(',');
		shapes.push(
			`<ellipse cx="${center[0]}" cy="${center[1]}" rx="2.3" ry="2.5" fill="#132532"/>`,
		);
	}
	panel(-12, 12, 2, 12, '#02544d');
	panel(-12, 12, 3, 11, '#0ca779');
	panel(-12, 12, 5.3, 6.6, '#e1fff1');
	for (let y = -11; y < 10; y += 5) panel(y, y + 4, 7, 10.7, '#122e47');
	panel(8.8, 11, 3.4, 10.8, '#193e4f');
	end(-6, 6, 2, 12, '#064c47');
	end(-5.6, 5.6, 3, 11, '#0a9269');
	end(-5, 5, front ? 5.7 : 7, 10.6, '#0b263f');
	end(-4.6, 4.6, 9.5, 10.4, front ? '#ffc547' : '#49768c');
	end(-5.4, -3.2, 3.4, 5, front ? '#fff8cb' : '#ff4739');
	end(3.2, 5.4, 3.4, 5, front ? '#fff8cb' : '#ff4739');
	end(-1.6, 1.6, 2.8, 4, '#fac74c');
	roof(-6, 6, -12, 12, '#026653');
	roof(-5.2, 5.2, -11, 11, '#38cb94');
	roof(-4, 4, -6, 4, '#d7f7ea');
	for (let y = -5; y < 0; y += 2) roof(-2.6, 2.6, y, y + 0.8, '#56847b');
	// A chevron beyond the windshield stays visible even from the rear.
	face(
		'#073e82',
		[
			[0, 22, 5],
			[-6.5, 13.5, 5],
			[0, 16, 5],
			[6.5, 13.5, 5],
		],
		'#fff',
		1.4,
	);
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44" width="44" height="44" aria-hidden="true">${shapes.join('')}</svg>`;
}

const views = new Map<number, string>();
export function drawBus(el: HTMLElement, heading: number) {
	const degrees = Math.round((heading * 180) / Math.PI / 4) * 4;
	if (el.dataset.heading === String(degrees)) return;
	el.dataset.heading = String(degrees);
	if (!views.has(degrees)) views.set(degrees, busBody(degrees));
	el.innerHTML = views.get(degrees)!;
}
