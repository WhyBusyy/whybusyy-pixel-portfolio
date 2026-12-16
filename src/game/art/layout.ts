/** 동네 전체 크기 (픽셀 칸 기준) */
export const STREET_W = 1280;
export const STREET_H = 960;

/** 같은 모양의 길 세 줄이 시작되는 높이 */
export const ROWS = [40, 340, 640];

/** 한 줄 안에서의 높이. 건물 바닥선은 104 */
export const GROUND = {
  sidewalk: 104,
  sidewalkH: 44,
  road: 154,
  roadH: 72,
  lowerWalk: 232,
  lowerWalkH: 30,
  /** 아래쪽 인도가 끝나고 잔디가 시작되는 높이 */
  walkBottom: 262,
};

/** 줄 사이를 잇는 골목 [왼쪽 x, 폭]. 앞에서부터 1-2번째 길, 2-3번째 길 사이 */
export const LANES: [number, number][][] = [
  [
    [326, 70],
    [1000, 70],
  ],
  [
    [44, 74],
    [716, 76],
  ],
];

/** 장소마다 그림과 사람의 기준점. 건물 그림과 이야기는 이 점을 원점으로 좌표를 쓴다 */
export const ORIGIN = {
  villa: [0, 40],
  deploy: [170, 40],
  matching: [208, 40],
  webinar: [580, 40],
  design: [860, 40],
  villaEast: [1130, 40],
  stall: [24, 340],
  board: [240, 340],
  cafe: [20, 340],
  meeting: [700, 340],
  cms: [746, 340],
  arcade: [58, 640],
  catalog: [364, 640],
  testenv: [850, 340],
  speed: [470, 640],
  qa: [80, 340],
  architecture: [830, 640],
  editor: [500, 640],
} satisfies Record<string, [number, number]>;

/** 전봇대 사이로 전선이 늘어진다 */
export const POLES: [number, number][] = [
  [150, 186],
  [556, 186],
  [830, 186],
  [1106, 186],
];

/** 연못 가운데 */
export const POND = { x: 902, y: 376, r: 50 };

/** 사람이 다닐 수 있는 범위. 길뿐 아니라 잔디밭도 걸을 수 있다 */
export const WALK_AREA = { left: 4, top: 34, right: STREET_W - 4, bottom: STREET_H - 8 };

/** 건물이 막는 자리 [x, y, 폭, 높이]. 지붕 끝부터 바닥선까지, 원점 기준 */
export const FOOTPRINTS: [keyof typeof ORIGIN, [number, number, number, number]][] = [
  ["villa", [0, 0, 140, 106]],
  ["deploy", [-2, 12, 156, 94]],
  ["matching", [152, 0, 172, 106]],
  ["webinar", [-2, -42, 224, 148]],
  ["design", [-2, -6, 214, 112]],
  ["villaEast", [0, 0, 140, 106]],
  ["stall", [0, 32, 120, 76]],
  ["cafe", [402, -24, 208, 130]],
  ["meeting", [0, -40, 60, 146]],
  ["cms", [340, -24, 184, 130]],
  ["arcade", [90, -24, 208, 130]],
  ["catalog", [0, 12, 100, 94]],
  ["speed", [-2, 4, 204, 102]],
  ["architecture", [-2, -38, 164, 144]],
  ["editor", [538, -24, 180, 130]],
];
