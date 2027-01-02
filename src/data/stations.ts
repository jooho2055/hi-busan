import { jangsanBoarding } from './haeundae-2-stops';
import type { Language } from './languages';

export type Point = [latitude: number, longitude: number];
function localized(en: string, ko: string, ja: string, tw: string, cn: string) {
	return { en, ko, ja, 'zh-TW': tw, 'zh-CN': cn } satisfies Record<Language, string>;
}
export const stationText = {
	close: localized('Stop following', '추적 종료', '追跡を終了', '停止追蹤', '停止跟踪'),
	directions: localized('Directions', '길찾기', '行き方', '路線規劃', '路线规划'),
	liveMap: localized(
		'Live bus map',
		'실시간 버스 지도',
		'リアルタイムバスマップ',
		'即時公車地圖',
		'实时公交地图',
	),
	back: localized('Back', '뒤로', '戻る', '返回', '返回'),
	from: localized(
		'Where are you starting?',
		'어디에서 출발하세요?',
		'どこから出発しますか？',
		'從哪裡出發？',
		'从哪里出发？',
	),
	change: localized('Change', '변경', '変更', '變更', '更改'),
	choose: localized(
		'Choose a route',
		'경로 선택',
		'ルートを選択',
		'選擇路線',
		'选择路线',
	),
	nextBus: localized(
		'Bus arrival at Jangsan',
		'장산역 버스 도착',
		'萇山駅のバス到着',
		'公車抵達萇山站',
		'公交抵达苌山站',
	),
	walkDuration: localized(
		'Walk to destination',
		'목적지까지 도보',
		'目的地までの徒歩時間',
		'步行至目的地',
		'步行至目的地',
	),
	boardWalk: localized(
		'Walk to board',
		'승차장까지 도보',
		'乗り場まで徒歩',
		'步行至乘車處',
		'步行至乘车处',
	),
	liveEmpty: localized(
		'No recent bus locations',
		'최근 버스 위치가 없어요',
		'最新の位置情報がありません',
		'暫無近期公車位置',
		'暂无近期公交位置',
	),
	liveLate: localized(
		'Locations may be out of date',
		'위치 정보가 늦게 들어오고 있어요',
		'位置情報が遅れています',
		'位置資訊可能延遲',
		'位置信息可能延迟',
	),
	liveError: localized(
		'Bus locations unavailable',
		'버스 위치를 불러올 수 없어요',
		'バスの位置を取得できません',
		'無法取得公車位置',
		'无法获取公交位置',
	),
	stationIntro: localized(
		'Ride from Jangsan Station to the Blueline Park stop.',
		'장산역에서 마을버스를 타고 블루라인파크 정류장에서 내려요.',
		'萇山駅からマウルバスでブルーラインパーク下車。',
		'從萇山站搭社區公車至藍線公園站。',
		'从苌山站乘社区巴士至蓝线公园站。',
	),

	stopList: localized('Bus stops', '버스 정류장', 'バス停', '公車站', '公交站'),
	toHaeundae: localized(
		'To Haeundae Station',
		'해운대역 방면',
		'海雲台駅方面',
		'往海雲臺站',
		'往海云台站',
	),
	toCheongsapo: localized(
		'To Cheongsapo',
		'청사포 방면',
		'青沙浦方面',
		'往青沙浦',
		'往青沙浦',
	),
	lastStop: localized('Last stop', '종점', '終点', '終點站', '终点站'),
	nextStop: localized('Next stop', '다음 정류장', '次のバス停', '下一站', '下一站'),
	busEstimate: localized('Estimated', '추정 위치', '推定位置', '推估位置', '估算位置'),
	busFix: localized(
		'Last GPS report',
		'마지막 GPS 위치',
		'最後のGPS位置',
		'最後 GPS 位置',
		'上次 GPS 位置',
	),
	busBadge: localized(
		'Haeundae {number}',
		'해운대구{number}',
		'海雲台区{number}',
		'海雲臺區{number}',
		'海云台区{number}',
	),
	busOverview: localized(
		'Full route',
		'노선 전체 보기',
		'路線全体',
		'查看全線',
		'查看全线',
	),
	busApprox: localized(
		'Approximate route',
		'참고용 노선',
		'参考ルート',
		'路線示意',
		'线路示意',
	),
	busLine: localized(
		'Haeundae {number} · Both directions',
		'해운대구{number}번 · 양방향',
		'海雲台区{number}番 · 両方向',
		'海雲臺區{number}號 · 雙向',
		'海云台区{number}路 · 双向',
	),
	busLoading: localized(
		'Finding buses…',
		'버스 위치 조회 중…',
		'バスを検索中…',
		'正在查詢公車…',
		'正在查询公交车…',
	),
	busEmpty: localized(
		'No recent GPS reports',
		'최근 1분 내 위치 정보가 없어요',
		'直近1分の位置情報はありません',
		'最近一分鐘沒有位置資訊',
		'最近一分钟没有位置信息',
	),
	busError: localized(
		'GPS unavailable · Retrying…',
		'위치 조회 실패 · 재시도 중',
		'位置情報を再取得中',
		'無法取得位置，正在重試',
		'无法获取位置，正在重试',
	),
	busDelay: localized('Delayed', '지연', '遅延', '延遲', '延迟'),
	busFocus: localized('Show bus', '버스 확대', 'バスを表示', '顯示公車', '显示公交车'),
	title: localized(
		'Beach Train stations',
		'해변열차 정거장',
		'海辺列車の駅',
		'海岸列車車站',
		'海岸列车车站',
	),
	link: localized(
		'Explore the station map',
		'해변열차 정거장 지도',
		'海辺列車の駅マップ',
		'查看海岸列車地圖',
		'查看海岸列车地图',
	),
	park: localized(
		'Haeundae Blueline Park',
		'해운대블루라인파크',
		'海雲台ブルーラインパーク',
		'海雲臺藍線公園',
		'海云台蓝线公园',
	),
	stations: localized(
		'Select a station',
		'정거장 선택',
		'駅を選択',
		'選擇車站',
		'选择车站',
	),
	to: localized(
		'Getting there',
		'정거장 가는 길',
		'駅へのアクセス',
		'前往車站',
		'前往车站',
	),
	locate: localized(
		'Route from my location',
		'내 위치에서 길찾기',
		'現在地からのルート',
		'從我的位置規劃路線',
		'从我的位置规划路线',
	),
	start: localized(
		'Choose a starting point',
		'출발지 직접 선택',
		'出発地を選ぶ',
		'選擇出發地',
		'选择出发地',
	),
	walk: localized('On foot', '도보', '徒歩', '步行', '步行'),
	bus: localized('Public transit', '대중교통', '公共交通', '大眾運輸', '公共交通'),
	operator: localized(
		'Official station guide',
		'운영사 교통 안내',
		'公式アクセス案内',
		'官方交通指南',
		'官方交通指南',
	),
	locating: localized(
		'Finding your location…',
		'현재 위치 확인 중…',
		'現在地を確認中…',
		'正在取得位置…',
		'正在获取位置…',
	),
	loading: localized(
		'Finding your route…',
		'경로 찾는 중…',
		'ルートを検索中…',
		'正在規劃路線…',
		'正在规划路线…',
	),
	positionError: localized(
		'Location unavailable. Check location permission or choose a start below.',
		'위치를 확인할 수 없어요. 위치 권한을 확인하거나 출발지를 선택해 주세요.',
		'位置情報の許可を確認するか、出発地を選んでください。',
		'無法取得位置，請確認定位權限或選擇出發地。',
		'无法获取位置，请确认定位权限或选择出发地。',
	),
	https: localized(
		'Use HTTPS for location access, or choose a start below.',
		'현재 위치는 HTTPS에서 사용할 수 있어요. 아래에서 출발지를 골라도 돼요.',
		'位置情報にはHTTPSが必要です。出発地も選べます。',
		'定位需要 HTTPS，也可以選擇出發地。',
		'定位需要 HTTPS，也可以选择出发地。',
	),
	error: localized(
		'Could not find a route. Try again or use the station guide below.',
		'경로를 찾지 못했어요. 다시 시도하거나 아래 교통 안내를 확인해 주세요.',
		'ルートを取得できません。再試行するか下の案内をご覧ください。',
		'無法取得路線，請重試或參考下方交通指南。',
		'无法获取路线，请重试或参考下方交通指南。',
	),
	range: localized(
		'Walking routes are available in the Busan area. Choose a local start below.',
		'부산 일대에서 출발하는 도보 경로를 지원해요. 아래에서 출발지를 고를 수 있어요.',
		'徒歩ルートは釜山周辺が対象です。出発地を選んでください。',
		'步行路線適用於釜山周邊，請選擇當地出發地。',
		'步行路线适用于釜山周边，请选择当地出发地。',
	),
	min: localized('min', '분', '分', '分鐘', '分钟'),
	origin: localized('My location', '내 위치', '現在地', '我的位置', '我的位置'),
	source: localized(
		'Routing uses your start and destination coordinates (OSRM / FOSSGIS).',
		'도보 경로를 찾을 때 출발지와 정거장 좌표를 OSRM / FOSSGIS에 보내요.',
		'徒歩ルート検索時は出発地と駅の座標を OSRM / FOSSGIS に送信します。',
		'規劃步行路線時會將起點與車站座標傳給 OSRM / FOSSGIS。',
		'规划步行路线时会将起点与车站坐标发送至 OSRM / FOSSGIS。',
	),
	steps: localized(
		'Walking directions',
		'도보 경로 안내',
		'徒歩ルートの詳細',
		'步行路線指引',
		'步行路线指引',
	),
	straight: localized('Continue', '계속 걷기', '直進', '直行', '直行'),
	left: localized('Turn left', '왼쪽으로', '左へ', '向左', '向左'),
	right: localized('Turn right', '오른쪽으로', '右へ', '向右', '向右'),
	arrive: localized(
		'Arrive at the station',
		'정거장 도착',
		'駅に到着',
		'抵達車站',
		'到达车站',
	),
	restore: localized(
		'Show all stations',
		'정거장 전체 보기',
		'全駅を表示',
		'顯示全部車站',
		'显示全部车站',
	),
	retry: localized('Try again', '다시 시도', '再試行', '重試', '重试'),
};
export const stations = [
	{
		id: 'mipo',
		point: [35.15829, 129.17272] as Point,
		name: localized('Mipo', '미포', '尾浦', '尾浦', '尾浦'),
		guide: localized(
			'From Jung-dong Station on Line 2, take Exit 7 and walk about 15 minutes.',
			'2호선 중동역 7번 출구에서 미포정거장까지 걸어서 약 15분이에요.',
			'地下鉄2号線・中洞駅7番出口から徒歩約15分。',
			'從地鐵2號線中洞站7號出口步行約15分鐘。',
			'从地铁2号线中洞站7号出口步行约15分钟。',
		),
	},
	{
		id: 'cheongsapo',
		point: [35.16126, 129.19154] as Point,
		name: localized('Cheongsapo', '청사포', '青沙浦', '青沙浦', '青沙浦'),
		guide: localized(
			'At Jangsan Station, use Exit 5. Take village bus Haeundae-gu 2 toward Cheongsapo and get off at Haeundae Blueline Park.',
			'장산역 5번 출구에서 청사포 방향 해운대구2번 마을버스를 타고 해운대블루라인파크에서 내려요.',
			'萇山駅5番出口から青沙浦方面のマウルバス「海雲台区2」に乗り、海雲台ブルーラインパークで下車。',
			'從萇山站5號出口搭往青沙浦的海雲臺區2號社區巴士，在海雲臺藍線公園下車。',
			'从苌山站5号出口乘往青沙浦的海云台区2号社区巴士，在海云台蓝线公园下车。',
		),
	},
	{
		id: 'songjeong',
		point: [35.18123, 129.20048] as Point,
		name: localized('Songjeong', '송정', '松亭', '松亭', '松亭'),
		guide: localized(
			'Use Exit 2 at Songjeong Station on the Donghae Line. Walk about 12 minutes to the former railway station for the Beach Train.',
			'동해선 송정역 2번 출구에서 옛 송정역 건물까지 약 12분 걸으면 해변열차 정거장이에요.',
			'東海線・松亭駅2番出口から海辺列車の旧松亭駅舎まで徒歩約12分。',
			'從東海線松亭站2號出口步行約12分鐘，到舊松亭站搭海岸列車。',
			'从东海线松亭站2号出口步行约12分钟，到旧松亭站搭海岸列车。',
		),
	},
] as const;
export type Station = (typeof stations)[number];
export const starts = [
	{
		point: [35.1698954, 129.1772122] as Point,
		name: localized(
			'Jangsan · Exit 5',
			'장산역 · 5번 출구',
			'萇山駅・5番出口',
			'萇山站 · 5號出口',
			'苌山站 · 5号出口',
		),
	},
	{
		point: [35.1662425, 129.1680691] as Point,
		name: localized(
			'Jung-dong · Exit 7',
			'중동역 · 7번 출구',
			'中洞駅・7番出口',
			'中洞站 · 7號出口',
			'中洞站 · 7号出口',
		),
	},
	{
		point: [35.1637531, 129.1587469] as Point,
		name: localized(
			'Haeundae Station',
			'해운대역',
			'海雲台駅',
			'海雲臺站',
			'海云台站',
		),
	},
];
export type WalkRoute = {
	line: Point[];
	meters: number;
	minutes: number;
	steps: {
		turn: 'straight' | 'left' | 'right' | 'arrive';
		street: string;
		meters: number;
	}[];
};

// The walking leg ends at the operator's named interchange. The bus leg is a
// published connection, not a live transit search or a bus arrival estimate.
export const transfers = {
	mipo: {
		point: [35.168855, 129.1759956] as Point,
		name: localized(
			'Jangsan · Exit 11',
			'장산역 · 11번 출구',
			'萇山駅・11番出口',
			'萇山站 · 11號出口',
			'苌山站 · 11号出口',
		),
		ride: localized(
			'Take bus 139 to Mipo–Moontan Road Entrance (미포·문탠로드입구). Walk about 10 minutes to Mipo Station.',
			'139번 버스를 타고 미포·문탠로드입구에서 내린 뒤 미포정거장까지 약 10분 걸어요.',
			'139番バスで「미포·문탠로드입구」下車、尾浦停車場まで徒歩約10分。',
			'搭139號巴士至「미포·문탠로드입구」，再步行約10分鐘到尾浦。',
			'乘139路到「미포·문탠로드입구」，再步行约10分钟到尾浦。',
		),
	},
	cheongsapo: {
		point: jangsanBoarding,
		name: localized(
			'Jangsan bus stop',
			'장산역 버스정류장',
			'萇山駅バス停',
			'萇山站公車站',
			'苌山站公交站',
		),
		ride: localized(
			'Board Haeundae-gu 2 toward Cheongsapo at Jangsan. The next stop is Busan Bank Jangsan Branch (부산은행장산지점). Get off at Blueline Park.',
			'장산역 정류장에서 다음 정류장이 부산은행장산지점인 청사포행 해운대구2번을 타고 블루라인파크에서 내려요.',
			'萇山駅バス停で次が「부산은행장산지점」の青沙浦方面・海雲台区2番に乗り、ブルーラインパークで下車。',
			'在萇山站搭往青沙浦的海雲臺區2號公車，下一站為釜山銀行萇山分行，於藍線公園下車。',
			'在苌山站乘往青沙浦的海云台区2路公交，下一站为釜山银行苌山支行，在蓝线公园下车。',
		),
	},
	songjeong: {
		point: [35.1815721, 129.1773679] as Point,
		name: localized(
			'Sinhaeundae · Exit 1',
			'신해운대역 · 1번 출구',
			'新海雲台駅・1番出口',
			'新海雲臺站 · 1號出口',
			'新海云台站 · 1号出口',
		),
		ride: localized(
			'Take bus 139 to Songjeong 1-danji Jugong (송정1단지주공). Walk about 3 minutes to the Beach Train station.',
			'139번 버스를 타고 송정1단지주공에서 내려 해변열차 정거장까지 약 3분 걸어요.',
			'139番バスで「송정1단지주공」下車、海辺列車の駅まで徒歩約3分。',
			'搭139號巴士至「송정1단지주공」，再步行約3分鐘至海岸列車車站。',
			'乘139路到「송정1단지주공」，再步行约3分钟至海岸列车车站。',
		),
	},
};
