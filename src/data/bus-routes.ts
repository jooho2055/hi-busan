import { haeundaeTwo, sharedRoads, stopVertices } from './haeundae-2';
import { villageStops } from './haeundae-2-stops';
import type { Point } from './stations';

// Busan BIMS stop order and turnaround (2027-01-01). Common stops reuse
// the corrected boarding points. Branch roads via FOSSGIS OSRM.
// © OpenStreetMap contributors (ODbL) https://www.openstreetmap.org/copyright
const extra: typeof villageStops = [
	{ id: '510720000', name: '영남아파트', point: [35.167933, 129.182941] },
	{ id: '185600102', name: '벽산아파트', point: [35.170808, 129.179263] },
	{ id: '510660000', name: '벽산아파트', point: [35.170646, 129.182882] },
	{ id: '516690000', name: '백병원사거리', point: [35.171816, 129.181459] },
	{ id: '516700000', name: '백병원사거리', point: [35.172126, 129.181269] },
	{ id: '501110000', name: '화목아파트', point: [35.17106, 129.178942] },
	{ id: '187410301', name: '중동우체국', point: [35.161319, 129.176077] },
	{ id: '185620202', name: '한라아파트', point: [35.170441, 129.18258] },
	{ id: '185520103', name: '슈퍼앞', point: [35.161135, 129.189705] },
	{ id: '187380102', name: '슈퍼앞', point: [35.161271, 129.189781] },
	{ id: '185520102', name: '새터', point: [35.161531, 129.187558] },
	{ id: '187380101', name: '새터', point: [35.161684, 129.187567] },
	{ id: '185520101', name: '해월정사어귀삼거리', point: [35.163007, 129.186579] },
	{ id: '187380104', name: '해월정사어귀삼거리', point: [35.162988, 129.186769] },
];
const hospital: Point[] = [
	[35.16798, 129.182727],
	[35.168287, 129.182828],
	[35.168757, 129.182877],
	[35.169349, 129.182927],
	[35.16938, 129.18293],
	[35.169805, 129.182885],
	[35.170282, 129.182793],
	[35.170398, 129.182762],
	[35.170613, 129.182703],
	[35.170658, 129.182691],
	[35.171124, 129.182515],
	[35.171545, 129.182289],
	[35.17217, 129.181855],
	[35.171955, 129.181387],
	[35.170887, 129.179061],
	[35.170524, 129.178271],
];
const village: Point[] = [
	[35.160631, 129.192411],
	[35.160681, 129.192173],
	[35.160655, 129.19184],
	[35.160576, 129.191462],
	[35.160653, 129.191397],
	[35.160683, 129.191309],
	[35.160835, 129.190697],
	[35.160914, 129.190384],
	[35.160929, 129.190348],
	[35.160955, 129.190285],
	[35.160972, 129.190246],
	[35.161001, 129.190177],
	[35.16123, 129.189748],
	[35.161334, 129.189552],
	[35.161359, 129.189507],
	[35.161374, 129.189415],
	[35.161376, 129.189332],
	[35.161589, 129.18889],
	[35.161613, 129.188796],
	[35.161606, 129.188775],
	[35.16159, 129.188725],
	[35.161409, 129.188498],
	[35.161381, 129.188434],
	[35.161387, 129.188332],
	[35.161518, 129.187956],
	[35.161567, 129.187814],
	[35.16166, 129.187552],
	[35.161835, 129.187063],
	[35.161907, 129.186955],
	[35.161944, 129.186899],
	[35.162089, 129.186835],
	[35.162521, 129.186789],
	[35.162913, 129.186717],
	[35.163282, 129.186665],
];

const seven = [
	...haeundaeTwo.slice(0, 44),
	...hospital,
	...haeundaeTwo.slice(51, 326),
	...hospital.slice().reverse(),
	...haeundaeTwo.slice(333),
];
const ten = [
	...haeundaeTwo.slice(0, 2),
	...village,
	...haeundaeTwo.slice(23, 354),
	...village.slice().reverse(),
	...haeundaeTwo.slice(375),
];

export const busRoutes: BusRoute[] = [
	{
		number: '2',
		id: '5290902000',
		points: haeundaeTwo,
		stops: villageStops,
		vertices: stopVertices,
		shared: sharedRoads,
		turn: 25,
	},
	{
		number: '7',
		id: '5290907000',
		points: seven,
		stops: [
			...villageStops.slice(0, 5),
			extra[0],
			extra[2],
			extra[4],
			extra[5],
			...villageStops.slice(7, 9),
			...villageStops.slice(10, 20),
			extra[6],
			...villageStops.slice(20, 39),
			...villageStops.slice(40, 43),
			extra[1],
			extra[3],
			extra[7],
			...villageStops.slice(45),
		],
		vertices: [
			0, 3, 16, 36, 41, 44, 52, 57, 58, 61, 70, 82, 88, 90, 93, 96, 102, 105, 108,
			115, 122, 124, 135, 169, 190, 201, 207, 214, 219, 235, 260, 271, 278, 285,
			288, 293, 297, 300, 303, 305, 311, 321, 331, 333, 336, 337, 342, 355, 358,
			378, 391, 395,
		],
		shared: [
			[0, 27],
			[34, 132],
			[138, 139],
			[151, 183],
			[221, 253],
			[258, 259],
			[261, 360],
			[367, 395],
		],
		turn: 27,
	},
	{
		number: '10',
		id: '5290910000',
		points: ten,
		stops: [
			villageStops[0],
			extra[9],
			extra[11],
			extra[13],
			villageStops[3],
			...villageStops.slice(5, 40),
			...villageStops.slice(42, 47),
			extra[12],
			extra[10],
			extra[8],
			villageStops[49],
		],
		vertices: [
			0, 14, 28, 34, 49, 57, 62, 65, 74, 83, 86, 92, 94, 97, 100, 106, 109, 112,
			119, 126, 139, 173, 194, 205, 211, 218, 223, 239, 264, 275, 282, 289, 292,
			297, 301, 304, 307, 309, 315, 319, 337, 340, 345, 350, 353, 368, 374, 388,
			403,
		],
		shared: [
			[0, 40],
			[47, 136],
			[142, 143],
			[155, 187],
			[225, 257],
			[262, 263],
			[265, 355],
			[362, 403],
		],
		turn: 25,
	},
];
export type BusRoute = {
	number: string;
	id: string;
	points: Point[];
	stops: typeof villageStops;
	vertices: number[];
	shared: readonly (readonly [number, number])[];
	turn: number;
};
