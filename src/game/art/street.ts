import { Brush, INK } from "@/game/art/brush";

/** 거리 전체 크기 (픽셀 칸 기준). 같은 모양의 길 두 줄이 위아래로 놓인다 */
export const STREET_W = 760;
export const STREET_H = 600;
/** 아래쪽 길이 시작되는 높이 */
export const LOWER = 300;

/** 한 줄 안에서 사람이 걸을 수 있는 세로 범위: 건물 앞 ~ 아래쪽 화단 앞 */
export const WALK_TOP = 106;
export const WALK_BOTTOM = 262;
/** 두 길을 잇는 골목 [왼쪽 x, 폭]. 오른쪽 골목에 검문소가 있다 */
export const LANES: [number, number][] = [
  [14, 60],
  [636, 76],
];

const SIDEWALK_Y = 104;
const SIDEWALK_H = 44;
const ROAD_Y = 154;
const ROAD_H = 72;
const LOWER_WALK_Y = 232;
const LOWER_WALK_H = 30;

const BRICK = ["#a4452f", "#8a3525", "#bb5a3e", "#6d281e"];
const BRICK_WARM = ["#b7563a", "#9a432d", "#cf6f4e", "#7c3022"];

function brickWall(b: Brush, x: number, y: number, w: number, h: number, c: string[]) {
  b.rect(x, y, w, h, c[1]);
  for (let j = 0; j < h; j += 4) {
    const offset = ((j / 4) % 2) * 5;
    for (let i = -offset; i < w; i += 10) {
      const from = Math.max(0, i);
      const to = Math.min(w, i + 9);
      if (to <= from) continue;
      const r = b.rnd();
      const color = r > 0.86 ? c[2] : r < 0.08 ? c[3] : c[0];
      b.rect(x + from, y + j, to - from, Math.min(3, h - j), color);
      if (r > 0.6) b.rect(x + from, y + j, to - from, 1, c[2]);
    }
  }
}

function windowFrame(
  b: Brush,
  x: number,
  y: number,
  w: number,
  h: number,
  { lit = false, grill = false } = {},
) {
  b.rect(x - 3, y - 4, w + 6, 3, "#d9c6a5");
  b.rect(x - 3, y - 2, w + 6, 1, INK);
  b.rect(x - 2, y - 1, w + 4, h + 3, INK);
  b.rect(x - 1, y, w + 2, h + 1, "#d8dde8");
  b.rect(x, y + 1, w, h - 1, INK);
  const [top, body] = lit ? ["#ffe6a0", "#ffd377"] : ["#86a9d6", "#5f83b5"];
  const half = (w - 3) >> 1;
  for (const px of [x + 1, x + 2 + half]) {
    b.rect(px, y + 2, half, h - 3, body);
    b.rect(px, y + 2, half, 4, top);
  }
  for (let k = 0; k < 5; k++) b.rect(x + 3 + k, y + h - 4 - k, 1, 1, "#ffffff");
  b.rect(x - 4, y + h + 2, w + 8, 3, "#cdb892");
  b.rect(x - 4, y + h + 5, w + 8, 1, INK);
  if (grill) {
    for (let i = x; i < x + w; i += 4) b.rect(i, y + (h >> 1), 1, h >> 1, "#e8ecf4");
    b.rect(x - 1, y + (h >> 1), w + 2, 1, "#e8ecf4");
  }
}

function airConditioner(b: Brush, x: number, y: number) {
  b.rect(x, y, 20, 15, INK);
  b.rect(x + 1, y + 1, 18, 13, "#d6dae4");
  b.rect(x + 1, y + 1, 18, 2, "#f3f5fa");
  b.disc(x + 8, y + 8, 5, "#6c738a");
  b.disc(x + 8, y + 8, 4, "#3d4257");
  b.rect(x + 4, y + 8, 8, 1, "#8b92a8");
  b.rect(x + 8, y + 4, 1, 8, "#8b92a8");
  b.rect(x + 15, y + 5, 3, 1, "#8b92a8");
  b.rect(x + 15, y + 7, 3, 1, "#8b92a8");
  b.rect(x + 2, y + 15, 2, 3, INK);
  b.rect(x + 16, y + 15, 2, 3, INK);
}

interface ShopOptions {
  sign: string;
  icon: (x: number, y: number) => void;
  signColors: [string, string, string];
  wall: [string, string];
  glass: [string, string, string];
  frame: string;
  door: number;
  pane: number;
  inside: (x: number, y: number, w: number) => void;
}

/** 1층 가게: 간판 + 통유리 + 문. y 는 바닥선 */
function shopFront(b: Brush, x: number, y: number, w: number, o: ShopOptions) {
  const top = y - 58;
  b.rect(x, top, w, 58, o.wall[0]);
  for (let i = x; i < x + w; i += 16) b.rect(i, top, 1, 58, o.wall[1]);

  b.rect(x + 3, top - 1, w - 6, 21, INK);
  b.rect(x + 4, top, w - 8, 19, o.signColors[0]);
  b.rect(x + 4, top, w - 8, 2, o.signColors[1]);
  b.rect(x + 4, top + 17, w - 8, 2, o.signColors[2]);
  const tx = x + (w >> 1) - (b.textWidth(o.sign, "large") >> 1) + 8;
  o.icon(tx - 18, top + 4);
  b.text(o.sign, tx, top + 4, "#ffffff", { size: "large", center: false });

  const gy = top + 24;
  b.rect(x + 7, gy - 1, w - 14, 33, INK);
  b.rect(x + 8, gy, w - 16, 31, o.glass[0]);
  b.rect(x + 8, gy, w - 16, 5, o.glass[1]);
  o.inside(x + 8, gy, w - 16);
  for (let i = x + 8; i < x + w - 10; i += o.pane) b.rect(i - 1, gy, 2, 31, o.frame);

  const dx = x + o.door;
  b.rect(dx - 2, gy - 2, 28, y - gy + 2, INK);
  b.rect(dx, gy, 24, y - gy - 1, o.frame);
  b.rect(dx + 3, gy + 3, 18, y - gy - 8, o.glass[2]);
  b.rect(dx + 3, gy + 3, 18, 3, "#fff8dc");
  b.rect(dx + 18, gy + 16, 2, 6, "#f4f6fb");
  for (let k = 0; k < 8; k++) b.rect(x + 14 + k, gy + 16 - k, 2, 1, "#ffffff");

  b.rect(x, y - 4, w, 4, "#6e6a72");
  b.rect(x, y - 4, w, 1, "#97929a");
  b.rect(dx - 4, y - 2, 32, 3, "#d3ccc4");
}

function paving(b: Brush, y: number, h: number) {
  b.rect(0, y, STREET_W, h, "#b9b2ab");
  for (let j = 0; j < h; j += 6)
    for (let i = -((j / 6) % 2) * 6; i < STREET_W; i += 12) {
      const r = b.rnd();
      const ph = Math.min(5, h - j);
      b.rect(i, y + j, 11, ph, r > 0.8 ? "#cac3bb" : r < 0.15 ? "#a59e98" : "#bfb8b1");
      b.rect(i, y + j, 11, 1, "#d3ccc4");
    }
}

function curb(b: Brush, y: number) {
  b.rect(0, y, STREET_W, 6, INK);
  b.rect(0, y + 1, STREET_W, 4, "#d7d2cc");
  b.rect(0, y + 1, STREET_W, 1, "#f0ece6");
  for (let i = 0; i < STREET_W; i += 24) b.rect(i, y + 1, 1, 4, "#8d8782");
}

function villa(b: Brush) {
  brickWall(b, 0, 0, 140, 104, BRICK);
  windowFrame(b, 14, 12, 34, 24, { grill: true });
  windowFrame(b, 64, 12, 34, 24, { lit: true });
  airConditioner(b, 106, 18);
  b.rect(102, 0, 3, 104, "#c9a23a");
  b.rect(102, 0, 1, 104, "#e8c65d");
  b.rect(0, 46, 140, 5, "#d9c6a5");
  b.rect(0, 46, 140, 1, "#efe0c4");
  b.rect(0, 51, 140, 1, INK);
  windowFrame(b, 10, 60, 30, 22, { grill: true });

  b.rect(52, 64, 36, 40, INK);
  b.rect(54, 66, 32, 38, "#4b5a6e");
  b.rect(56, 68, 28, 9, "#86a9d6");
  b.rect(56, 68, 28, 3, "#b9d4f0");
  b.rect(57, 79, 12, 23, "#5d7089");
  b.rect(71, 79, 12, 23, "#5d7089");
  b.rect(67, 88, 2, 5, "#f2c230");
  b.rect(45, 50, 50, 15, INK);
  b.rect(46, 51, 48, 13, "#f3e6c8");
  b.text("행복빌라", 70, 54, "#5a3a22", { size: "small" });

  b.rect(110, 66, 18, 22, INK);
  b.rect(111, 67, 16, 20, "#c7ccd8");
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 2; i++) {
      b.rect(112 + i * 8, 69 + j * 6, 6, 4, "#8b92a8");
      b.rect(113 + i * 8, 70 + j * 6, 3, 1, "#ffffff");
    }
  b.rect(0, 100, 140, 4, "#6e6a72");
}

function pharmacy(b: Brush) {
  brickWall(b, 152, 0, 172, 46, BRICK_WARM);
  windowFrame(b, 170, 10, 36, 24);
  windowFrame(b, 222, 10, 36, 24, { lit: true });
  windowFrame(b, 274, 10, 36, 24);
  b.rect(152, 42, 172, 4, "#e7d8bb");
  b.rect(152, 46, 172, 1, INK);
  const pills = ["#e0604f", "#3f7fe0", "#f0b43c", "#ffffff", "#7a5bd6", "#37b87a"];
  shopFront(b, 152, 104, 172, {
    sign: "약국",
    icon: (x, y) => {
      b.rect(x + 4, y, 4, 12, "#ffffff");
      b.rect(x, y + 4, 12, 4, "#ffffff");
    },
    signColors: ["#1d8f5a", "#37b87a", "#136b42"],
    wall: ["#eef2ec", "#d6ddd4"],
    glass: ["#cfeede", "#eafff4", "#f4fff0"],
    frame: "#f7faf8",
    door: 74,
    pane: 33,
    inside: (x, y, w) => {
      for (let r = 0; r < 3; r++) {
        b.rect(x + 2, y + 9 + r * 8, w - 4, 1, "#8fb8a2");
        for (let i = 0; i < w - 8; i += 5)
          b.rect(x + 4 + i, y + 4 + r * 8 + (b.rnd() > 0.5 ? 1 : 0), 3, 5, pills[(b.rnd() * 6) | 0]);
      }
    },
  });
}

/** 인쇄소 유리 칸마다 벽보가 두 장씩 붙는다 */
const posterOffset = (i: number) => (i >> 1) * 36 + (i % 2) * 16 + 3;
/** 벽보 여섯 장의 왼쪽 위 좌표 */
export const POSTERS = Array.from({ length: 6 }, (_, i): [number, number] => [
  350 + posterOffset(i),
  77,
]);

function printShop(b: Brush) {
  b.rect(342, 0, 180, 46, "#d9cbb0");
  for (let j = 0; j < 46; j += 8) {
    b.rect(342, j, 180, 1, "#c4b494");
    for (let i = ((j / 8) % 2) * 12; i < 180; i += 24) b.rect(342 + i, j, 1, 8, "#c4b494");
  }
  windowFrame(b, 358, 10, 36, 24, { lit: true });
  windowFrame(b, 410, 10, 36, 24, { lit: true });
  windowFrame(b, 462, 10, 36, 24);
  b.rect(342, 42, 180, 4, "#f1e6cd");
  b.rect(342, 46, 180, 1, INK);
  const posters = ["#9fc2ff", "#ffb48a", "#a9e3c2", "#ffd55c", "#c9b1ff", "#ff9fb5"];
  shopFront(b, 342, 104, 180, {
    sign: "콘텐츠 인쇄소",
    icon: (x, y) => {
      b.rect(x, y, 12, 12, "#ffffff");
      b.rect(x + 1, y + 1, 10, 3, "#f0b43c");
      b.rect(x + 2, y + 6, 4, 4, "#2563eb");
      b.rect(x + 7, y + 6, 4, 1, INK);
      b.rect(x + 7, y + 8, 4, 1, INK);
    },
    signColors: ["#2563eb", "#5b8cff", "#1a48b8"],
    wall: ["#e9dcc2", "#d2c3a3"],
    glass: ["#ffe9b8", "#fff6dc", "#fff3cf"],
    frame: "#34435f",
    door: 126,
    pane: 36,
    inside: (x, y) => {
      posters.forEach((color, i) => {
        const px = x + posterOffset(i);
        b.rect(px, y + 7, 13, 16, INK);
        b.rect(px + 1, y + 8, 11, 14, "#ffffff");
        b.rect(px + 2, y + 9, 9, 6, color);
        b.rect(px + 2, y + 17, 9, 1, "#7c8196");
        b.rect(px + 2, y + 19, 6, 1, "#7c8196");
      });
    },
  });
}

function warehouse(b: Brush) {
  b.rect(540, 0, 176, 46, "#c98b52");
  for (let i = 540; i < 716; i += 6) b.rect(i, 0, 2, 46, "#b3753f");
  windowFrame(b, 560, 10, 36, 24);
  windowFrame(b, 612, 10, 36, 24, { lit: true });
  windowFrame(b, 664, 10, 36, 24);
  b.rect(540, 42, 176, 4, "#f1d9b5");
  b.rect(540, 46, 176, 1, INK);
  shopFront(b, 540, 104, 176, {
    sign: "에디터 창고",
    icon: (x, y) => {
      b.rect(x, y + 1, 12, 10, "#ffffff");
      b.rect(x + 1, y + 2, 10, 8, "#b5672f");
      b.rect(x + 5, y + 2, 2, 8, "#ffe2b8");
    },
    signColors: ["#b5601f", "#e08a45", "#8a4614"],
    wall: ["#e6c193", "#cfa673"],
    glass: ["#6b4a34", "#85603f", "#ffe2b8"],
    frame: "#4a3526",
    door: 134,
    pane: 42,
    inside: (x, y) => {
      for (let i = 0; i < 7; i++) {
        const h = 10 + ((i * 5) % 9);
        b.rect(x + 4 + i * 17, y + 30 - h, 14, h, "#d9a066");
        b.rect(x + 10 + i * 17, y + 30 - h, 2, h, "#f3d9ae");
      }
    },
  });
}

/** 아래쪽 건물의 옥상. 위쪽 길에서 내려다보인다 */
function rooftop(b: Brush, x: number, w: number) {
  const y = LOWER - 24;
  b.rect(x, y, w, 24, INK);
  b.rect(x + 1, y + 1, w - 2, 22, "#4c8f6a");
  b.rect(x + 1, y + 1, w - 2, 3, "#d9d3c8");
  for (let i = x + 12; i < x + w - 12; i += 22) b.rect(i, y + 8, 12, 1, "#5da67d");
  // 노란 물탱크
  b.rect(x + w - 34, y - 8, 20, 24, INK);
  b.rect(x + w - 33, y - 7, 18, 22, "#f0b43c");
  b.rect(x + w - 33, y - 7, 18, 4, "#ffd36b");
  b.rect(x + w - 33, y + 4, 18, 1, "#cf932a");
}

function arcade(b: Brush) {
  const y = LOWER;
  rooftop(b, 90, 208);
  b.rect(92, y, 204, 46, "#3a2d63");
  for (let i = 92; i < 296; i += 12) b.rect(i, y, 1, 46, "#2c2150");
  windowFrame(b, 110, y + 10, 36, 24, { lit: true });
  windowFrame(b, 176, y + 10, 36, 24);
  windowFrame(b, 242, y + 10, 36, 24, { lit: true });
  b.rect(92, y + 42, 204, 4, "#ff7fb0");
  b.rect(92, y + 46, 204, 1, INK);
  shopFront(b, 92, y + 104, 204, {
    sign: "오락실",
    icon: (x, yy) => {
      b.rect(x, yy + 2, 12, 8, "#ffffff");
      b.rect(x + 3, yy + 4, 1, 3, "#c2407a");
      b.rect(x + 2, yy + 5, 3, 1, "#c2407a");
      b.rect(x + 8, yy + 5, 2, 2, "#c2407a");
    },
    signColors: ["#c2407a", "#f07fb0", "#8f2a57"],
    wall: ["#4a3a7a", "#3a2d63"],
    glass: ["#2a1f4d", "#433471", "#ffb3d1"],
    frame: "#7a5bd6",
    door: 90,
    pane: 47,
    inside: (x, yy, w) => {
      for (let i = 6; i < w - 4; i += 9)
        b.rect(x + i, yy + 7 + ((i * 7) % 5), 2, 2, ["#ff7fb0", "#7df3d0", "#ffd55c"][i % 3]);
    },
  });
}

function cafe(b: Brush) {
  const y = LOWER;
  rooftop(b, 402, 208);
  brickWall(b, 404, y, 204, 46, BRICK_WARM);
  windowFrame(b, 424, y + 10, 36, 24, { lit: true });
  windowFrame(b, 488, y + 10, 36, 24);
  windowFrame(b, 552, y + 10, 36, 24, { lit: true });
  b.rect(404, y + 42, 204, 4, "#f1d9b5");
  b.rect(404, y + 46, 204, 1, INK);
  shopFront(b, 404, y + 104, 204, {
    sign: "카페 도토리",
    icon: (x, yy) => {
      b.rect(x + 1, yy + 4, 8, 7, "#ffffff");
      b.rect(x + 9, yy + 5, 2, 4, "#ffffff");
      b.rect(x + 3, yy, 1, 3, "#ffffff");
      b.rect(x + 6, yy, 1, 3, "#ffffff");
    },
    signColors: ["#6b4226", "#936142", "#4a2c18"],
    wall: ["#fff0e2", "#ecccae"],
    glass: ["#ffe1a0", "#fff1cb", "#fff6dc"],
    frame: "#6b4226",
    door: 150,
    pane: 47,
    inside: (x, yy) => {
      for (const i of [16, 62, 108]) {
        b.rect(x + i, yy + 5, 1, 5, INK);
        b.rect(x + i - 4, yy + 10, 9, 4, "#e8645a");
        b.rect(x + i - 8, yy + 24, 17, 2, "#8a5a34");
        b.rect(x + i - 1, yy + 26, 3, 5, "#6b4226");
      }
    },
  });
}

function grass(b: Brush, x: number, y: number, w: number, h: number) {
  b.rect(x, y, w, h, "#4f9a48");
  for (let i = 0; i < (w * h) / 40; i++)
    b.rect(x + b.rnd() * (w - 2), y + b.rnd() * h, 1 + (b.rnd() > 0.5 ? 1 : 0), 1, b.rnd() > 0.5 ? "#63b357" : "#428540");
  for (let i = 0; i < (w * h) / 620; i++) {
    const fx = x + 4 + b.rnd() * (w - 8);
    const fy = y + 5 + b.rnd() * (h - 8);
    b.rect(fx - 1, fy - 1, 3, 1, ["#ffffff", "#ffb3c7", "#ffd55c"][(b.rnd() * 3) | 0]);
    b.rect(fx, fy - 2, 1, 3, "#fff3b0");
  }
}

/** 인도 · 차도 · 인도 · 화단 한 줄 */
function roadRow(b: Brush, y0: number, crosswalkX: number) {
  paving(b, y0 + SIDEWALK_Y, SIDEWALK_H);
  const ty = y0 + SIDEWALK_Y + SIDEWALK_H - 14;
  b.rect(0, ty, STREET_W, 8, "#d9a21f");
  for (let i = 0; i < STREET_W; i += 8) {
    b.rect(i, ty, 7, 7, "#efbd35");
    for (let a = 1; a < 6; a += 2) b.rect(i + a, ty + 1, 1, 5, "#ffd968");
  }
  curb(b, y0 + SIDEWALK_Y + SIDEWALK_H);

  const ry = y0 + ROAD_Y;
  b.rect(0, ry, STREET_W, ROAD_H, "#3d3b47");
  for (let i = 0; i < (STREET_W * ROAD_H) / 9; i++)
    b.rect(
      b.rnd() * STREET_W,
      ry + b.rnd() * ROAD_H,
      1 + (b.rnd() > 0.8 ? 1 : 0),
      1,
      ["#45434f", "#353340", "#4c4a57"][(b.rnd() * 3) | 0],
    );
  for (let i = 0; i < STREET_W; i += 40) b.rect(i, ry + 34, 22, 3, "#f2c230");
  // 횡단보도: 차가 다니는 방향과 나란한 가로줄이 길을 건너며 쌓인다
  b.rect(crosswalkX - 2, ry + 1, 60, ROAD_H - 2, "#3d3b47");
  for (let j = 4; j < ROAD_H - 6; j += 11) b.rect(crosswalkX, ry + j, 56, 6, "#e6e3ea");

  curb(b, ry + ROAD_H);
  paving(b, y0 + LOWER_WALK_Y, LOWER_WALK_H);
  grass(b, 0, y0 + WALK_BOTTOM, STREET_W, LOWER - WALK_BOTTOM);
}

/** 두 길을 잇는 골목 바닥 */
function lane(b: Brush, x: number, w: number) {
  const top = WALK_BOTTOM;
  const bottom = LOWER + SIDEWALK_Y;
  b.rect(x - 1, top, w + 2, bottom - top, INK);
  b.rect(x, top, w, bottom - top, "#b0a9a2");
  for (let y = top; y < bottom; y += 6)
    for (let i = 0; i < w; i += 12) {
      const r = b.rnd();
      b.rect(x + i, y, Math.min(11, w - i), 5, r > 0.8 ? "#cac3bb" : r < 0.15 ? "#a59e98" : "#bfb8b1");
      b.rect(x + i, y, Math.min(11, w - i), 1, "#d3ccc4");
    }
}

/** 움직이지 않는 배경 전체 */
export function drawStreet(ctx: CanvasRenderingContext2D) {
  const b = new Brush(ctx);
  b.rect(0, 0, STREET_W, STREET_H, "#14111f");
  villa(b);
  b.rect(143, 0, 2, 104, "#2c2840");
  b.rect(142, 60, 8, 44, "#1c1830");
  pharmacy(b);
  b.rect(330, 0, 1, 104, "#2c2840");
  printShop(b);
  b.rect(530, 0, 1, 104, "#2c2840");
  warehouse(b);
  brickWall(b, 716, 0, STREET_W - 716, 104, BRICK);
  windowFrame(b, 726, 12, 26, 24, { lit: true });
  b.rect(716, 100, STREET_W - 716, 4, "#6e6a72");

  // 약국 돌출 간판
  b.rect(318, 48, 13, 36, INK);
  b.rect(319, 49, 11, 34, "#1d8f5a");
  b.rect(319, 49, 11, 1, "#37b87a");
  b.text("약", 325, 52, "#ffffff");
  b.text("국", 325, 66, "#ffffff");

  roadRow(b, 0, 340);
  grass(b, 0, WALK_BOTTOM, STREET_W, LOWER + SIDEWALK_Y - WALK_BOTTOM);
  arcade(b);
  cafe(b);
  roadRow(b, LOWER, 200);
  for (const [x, w] of LANES) lane(b, x, w);
}

/** 건물 사이에 늘어진 전선. 항상 맨 위에 그린다 */
export function drawWires(ctx: CanvasRenderingContext2D) {
  const b = new Brush(ctx);
  for (let i = 0; i < STREET_W; i++) {
    const d = ((i + 184) % 334) / 334;
    const sag = 4 * d * (1 - d);
    b.rect(i, 4 + Math.round(14 * sag), 1, 1, INK);
    b.rect(i, 9 + Math.round(18 * sag), 1, 1, INK);
  }
}

export interface Prop {
  key: string;
  w: number;
  h: number;
  /** 그림 안에서 바닥에 닿는 점 */
  foot: [number, number];
  draw: (b: Brush) => void;
  /** 바닥에서 막히는 폭과 깊이. 없으면 통과한다 */
  block?: [number, number];
}

const pot = (key: string, bloom?: string): Prop => ({
  key,
  w: 14,
  h: 18,
  foot: [6, 17],
  block: [10, 4],
  draw: (b) => {
    const [x, y] = [6, 17];
    b.rect(x - 4, y - 6, 9, 6, INK);
    b.rect(x - 3, y - 5, 7, 5, "#b5603c");
    b.rect(x - 3, y - 5, 7, 1, "#d67f55");
    b.disc(x, y - 10, 5, INK);
    b.disc(x, y - 10, 4, "#2f8a4a");
    b.disc(x - 1, y - 12, 2, "#5cba5f");
    if (bloom) {
      b.rect(x - 3, y - 11, 2, 2, bloom);
      b.rect(x + 2, y - 9, 2, 2, bloom);
      b.rect(x + 1, y - 13, 2, 2, bloom);
    }
  },
});

export const BUS_W = 170;
export const BUS_H = 74;

export const PROPS = {
  pole: {
    key: "pole",
    w: 8,
    h: 152,
    foot: [4, 150],
    block: [8, 5],
    draw: (b) => {
      const [x, y] = [4, 150];
      b.rect(x - 3, 0, 6, 150, INK);
      b.rect(x - 2, 0, 4, 149, "#8f8a86");
      b.rect(x - 2, 0, 1, 149, "#b5b0aa");
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 4; i++)
          b.rect(x - 2 + i, y - 10 - j * 3 + (i % 2), 1, 2, (i + j) % 2 ? INK : "#f2c230");
      b.rect(x - 2, y - 52, 4, 10, "#ffffff");
      b.rect(x - 1, y - 50, 2, 1, "#2563eb");
      b.rect(x - 1, y - 48, 2, 1, "#e0503f");
    },
  },
  busStop: {
    key: "bus-stop",
    w: 30,
    h: 74,
    foot: [14, 73],
    block: [5, 4],
    draw: (b) => {
      b.rect(12, 10, 3, 63, INK);
      b.rect(13, 10, 1, 63, "#8b92a8");
      b.rect(0, 0, 28, 18, INK);
      b.rect(1, 1, 26, 16, "#2f8a4a");
      b.rect(1, 1, 26, 2, "#58b86a");
      b.text("버스", 14, 4, "#ffffff");
    },
  },
  bench: {
    key: "bench",
    w: 28,
    h: 12,
    foot: [13, 10],
    block: [26, 4],
    draw: (b) => {
      b.rect(0, 0, 26, 4, INK);
      b.rect(1, 1, 24, 2, "#d08d55");
      b.rect(0, 4, 26, 3, INK);
      b.rect(1, 4, 24, 1, "#b6733f");
      b.rect(2, 7, 2, 3, INK);
      b.rect(22, 7, 2, 3, INK);
    },
  },
  sign: {
    key: "sign",
    w: 30,
    h: 32,
    foot: [15, 31],
    block: [26, 4],
    draw: (b) => {
      b.rect(0, 0, 30, 31, INK);
      b.rect(1, 1, 28, 28, "#fffaf0");
      b.text("거래", 15, 4, "#136b42");
      b.text("신청", 15, 16, "#136b42");
    },
  },
  potPink: pot("pot-pink", "#ff9fb5"),
  potYellow: pot("pot-yellow", "#ffd55c"),
  potWhite: pot("pot-white", "#ffffff"),
  potGreen: pot("pot-green"),
  tree: {
    key: "tree",
    w: 38,
    h: 44,
    foot: [18, 40],
    block: [8, 4],
    draw: (b) => {
      const [x, y] = [18, 40];
      b.shadow(x, y, 12);
      b.rect(x - 3, y - 10, 6, 10, INK);
      b.rect(x - 2, y - 10, 4, 9, "#9a6240");
      b.rect(x - 2, y - 10, 1, 9, "#b97a50");
      b.disc(x, y - 21, 14, INK);
      b.disc(x - 8, y - 15, 8, INK);
      b.disc(x + 8, y - 15, 8, INK);
      b.disc(x, y - 21, 13, "#e8799a");
      b.disc(x - 8, y - 15, 7, "#c85a80");
      b.disc(x + 8, y - 15, 7, "#c85a80");
      b.disc(x - 2, y - 23, 10, "#f59ab4");
      b.disc(x - 4, y - 27, 5, "#ffc1d0");
      for (const [dx, dy] of [[4, -18], [-8, -16], [7, -24], [0, -14], [9, -13]])
        b.rect(x + dx, y + dy, 2, 1, "#ffc1d0");
    },
  },
  bus: {
    key: "bus",
    w: BUS_W,
    h: BUS_H,
    foot: [0, 69],
    draw: (b) => {
      const [x, y, w, h] = [0, 69, 168, 66];
      b.ctx.globalAlpha = 0.3;
      b.rect(x + 4, y - 3, w - 4, 8, "#0d0b16");
      b.ctx.globalAlpha = 1;
      b.rect(x + 3, y - h, w - 6, h - 6, INK);
      b.rect(x, y - h + 5, w, h - 14, INK);
      b.rect(x + 3, y - h + 2, w - 6, h - 10, "#3f9b4a");
      b.rect(x + 2, y - h + 6, w - 4, h - 17, "#3f9b4a");
      b.rect(x + 4, y - h + 1, w - 8, 5, "#6cc274");
      b.rect(x + 2, y - 24, w - 4, 3, "#f3f6ea");
      b.rect(x + 2, y - 12, w - 4, 3, "#2b7436");
      for (const wx of [x + 10, x + 37, x + 64, x + 117]) {
        b.rect(wx - 1, y - h + 11, 25, 25, INK);
        b.rect(wx, y - h + 12, 23, 23, "#35506f");
        b.rect(wx, y - h + 12, 23, 7, "#7fb0d8");
        b.rect(wx + 11, y - h + 12, 1, 23, INK);
        for (let k = 0; k < 6; k++) b.rect(wx + 3 + k, y - h + 30 - k, 1, 1, "#cfe8fa");
      }
      const dx = x + 92;
      b.rect(dx - 1, y - h + 9, 22, h - 18, INK);
      for (const px of [dx, dx + 11]) {
        b.rect(px, y - h + 10, 9, h - 20, "#7fb0d8");
        b.rect(px, y - h + 28, 9, h - 38, "#35506f");
      }
      b.rect(x + w - 24, y - h + 10, 20, 28, INK);
      b.rect(x + w - 23, y - h + 11, 18, 26, "#7fb0d8");
      b.rect(x + w - 23, y - h + 24, 18, 13, "#35506f");
      b.rect(x + w - 6, y - 20, 5, 6, "#ffe38a");
      b.rect(x + 14, y - 24, 74, 14, "#f3f6ea");
      b.text("서대문 03", x + 51, y - 21, "#2b7436");
      for (const wx of [x + 30, x + w - 34]) {
        b.disc(wx, y - 7, 10, INK);
        b.disc(wx, y - 7, 8, "#2a2836");
        b.disc(wx, y - 7, 5, "#b9bfcc");
        b.disc(wx, y - 7, 2, "#5d6376");
      }
    },
  },
  posterOld: {
    key: "poster-old",
    w: 13,
    h: 16,
    foot: [0, 0],
    draw: (b) => {
      b.rect(0, 0, 13, 16, INK);
      b.rect(1, 1, 11, 14, "#b8b3aa");
      b.rect(2, 2, 9, 6, "#a09a90");
      b.rect(2, 10, 9, 1, "#8a847b");
      b.rect(2, 12, 6, 1, "#8a847b");
      for (let k = 0; k < 6; k++) b.rect(3 + k, 12 - k * 2, 2, 2, "#c0574a");
    },
  },
  crate: {
    key: "crate",
    w: 34,
    h: 28,
    foot: [17, 27],
    block: [34, 8],
    draw: (b) => {
      b.rect(0, 0, 34, 28, INK);
      b.rect(1, 1, 32, 26, "#d08f55");
      b.rect(1, 1, 32, 4, "#e9b57c");
      for (let i = 9; i < 33; i += 8) b.rect(i, 5, 1, 22, "#b3743d");
      b.rect(1, 22, 32, 1, "#b3743d");
    },
  },
  crateBig: {
    key: "crate-big",
    w: 48,
    h: 38,
    foot: [24, 37],
    block: [48, 8],
    draw: (b) => {
      b.rect(0, 0, 48, 38, INK);
      b.rect(1, 1, 46, 36, "#d08f55");
      b.rect(1, 1, 46, 4, "#e9b57c");
      for (let i = 9; i < 47; i += 8) b.rect(i, 5, 1, 32, "#b3743d");
      b.rect(5, 12, 38, 16, INK);
      b.rect(6, 13, 36, 14, "#fffaf0");
      b.text("2.5GB", 24, 16, "#b5402f");
    },
  },
  boxSmall: {
    key: "box-small",
    w: 26,
    h: 18,
    foot: [13, 17],
    block: [26, 4],
    draw: (b) => {
      b.rect(0, 0, 26, 18, INK);
      b.rect(1, 1, 24, 16, "#f3d9ae");
      b.rect(1, 1, 24, 2, "#fff0d2");
      b.text("3MB", 13, 5, "#136b42");
    },
  },
  booth: {
    key: "booth",
    w: 34,
    h: 56,
    foot: [17, 55],
    block: [30, 16],
    draw: (b) => {
      b.rect(2, 8, 30, 48, INK);
      b.rect(3, 9, 28, 46, "#dfe8f7");
      b.rect(0, 0, 34, 10, INK);
      b.rect(1, 1, 32, 8, "#2563eb");
      b.rect(1, 1, 32, 2, "#5b8cff");
      b.rect(7, 14, 20, 15, INK);
      b.rect(8, 15, 18, 13, "#9fd8f5");
      b.rect(8, 15, 18, 3, "#e8f8ff");
      b.text("QA", 17, 34, "#173a8f");
      b.rect(3, 49, 28, 6, "#b9c6de");
    },
  },
  barrierClosed: {
    key: "barrier-closed",
    w: 46,
    h: 22,
    foot: [0, 21],
    draw: (b) => {
      b.rect(0, 2, 6, 20, INK);
      b.rect(1, 3, 4, 18, "#8b92a8");
      b.rect(4, 4, 42, 7, INK);
      for (let i = 0; i < 40; i++) b.rect(5 + i, 5, 1, 5, ((i / 6) | 0) % 2 ? "#ffffff" : "#e8645a");
    },
  },
  barrierOpen: {
    key: "barrier-open",
    w: 12,
    h: 48,
    foot: [0, 47],
    draw: (b) => {
      b.rect(0, 28, 6, 20, INK);
      b.rect(1, 29, 4, 18, "#8b92a8");
      b.rect(1, 0, 7, 34, INK);
      for (let i = 0; i < 32; i++) b.rect(2, 1 + i, 5, 1, ((i / 6) | 0) % 2 ? "#ffffff" : "#e8645a");
      b.rect(6, 34, 4, 4, "#3ddc84");
    },
  },
  robot: {
    key: "robot",
    w: 26,
    h: 38,
    foot: [13, 36],
    draw: (b) => {
      const [x, y] = [13, 35];
      b.shadow(x, y, 9);
      b.rect(x - 1, y - 33, 2, 6, INK);
      b.disc(x, y - 32, 2, "#3ddc84");
      b.rect(x - 10, y - 27, 20, 15, INK);
      b.rect(x - 9, y - 26, 18, 13, "#dfe8f7");
      b.rect(x - 9, y - 26, 18, 2, "#ffffff");
      b.rect(x - 7, y - 23, 14, 7, "#173a8f");
      b.rect(x - 5, y - 21, 3, 3, "#7df3d0");
      b.rect(x + 2, y - 21, 3, 3, "#7df3d0");
      b.rect(x - 8, y - 12, 16, 10, INK);
      b.rect(x - 7, y - 11, 14, 8, "#2563eb");
      b.rect(x - 3, y - 9, 6, 4, "#ffffff");
      for (const s of [-12, 8]) {
        b.rect(x + s, y - 11, 4, 7, INK);
        b.rect(x + s + 1, y - 10, 2, 5, "#a9b8d6");
      }
      b.rect(x - 6, y - 2, 4, 3, INK);
      b.rect(x + 2, y - 2, 4, 3, INK);
    },
  },
  board: {
    key: "board",
    w: 64,
    h: 52,
    foot: [32, 51],
    block: [60, 4],
    draw: (b) => {
      b.rect(5, 38, 4, 14, INK);
      b.rect(55, 38, 4, 14, INK);
      b.rect(0, 10, 64, 32, INK);
      b.rect(1, 11, 62, 30, "#b9793f");
      b.rect(4, 14, 56, 24, "#e7bd86");
      b.rect(8, 0, 48, 14, INK);
      b.rect(9, 1, 46, 12, "#fffaf0");
      b.text("오픈소스", 32, 2, INK);
      for (const [x, c] of [[8, "#2563eb"], [35, "#1d8f5a"]] as const) {
        b.rect(x, 18, 21, 17, INK);
        b.rect(x + 1, 19, 19, 15, "#ffffff");
        b.rect(x + 3, 21, 11, 2, c);
        b.rect(x + 3, 25, 15, 1, "#8a93b5");
        b.rect(x + 3, 28, 12, 1, "#8a93b5");
        b.rect(x + 9, 17, 3, 3, "#e8645a");
      }
    },
  },
  table: {
    key: "table",
    w: 34,
    h: 48,
    foot: [17, 46],
    block: [20, 4],
    draw: (b) => {
      b.shadow(17, 45, 11);
      b.rect(16, 10, 3, 34, INK);
      for (let j = 0; j < 12; j++) {
        const half = 4 + j;
        b.rect(17 - half, j, half * 2, 1, INK);
        if (j > 0) for (let i = -half + 1; i < half - 1; i++) b.rect(17 + i, j, 1, 1, (((i + 20) / 5) | 0) % 2 ? "#ffffff" : "#e8645a");
      }
      b.rect(1, 12, 32, 1, INK);
      b.rect(5, 28, 24, 5, INK);
      b.rect(6, 29, 22, 3, "#d08d55");
      b.rect(9, 24, 5, 5, INK);
      b.rect(10, 25, 3, 3, "#ffffff");
      b.rect(12, 43, 11, 3, INK);
    },
  },
} satisfies Record<string, Prop>;

/** 오락기 한 대. 켜진 화면이 두 장이라 번갈아 깜빡인다 */
export const MACHINE_W = 17;
export const MACHINE_H = 34;
const MACHINE_COLORS = ["#3f7fe0", "#e8645a", "#2fa577", "#f0b43c", "#e85d9c", "#5bb9e8", "#8a5be0"];

export function drawMachine(ctx: CanvasRenderingContext2D, index: number, frame: 0 | 1) {
  const b = new Brush(ctx);
  const color = MACHINE_COLORS[index % MACHINE_COLORS.length];
  b.rect(0, 0, 17, 34, INK);
  b.rect(1, 1, 15, 32, color);
  b.rect(2, 2, 13, 5, frame ? "#fff6c9" : "#ffe08a");
  b.rect(2, 9, 13, 11, INK);
  b.rect(3, 10, 11, 9, "#15122b");
  for (let i = 0; i < 5; i++) {
    const x = 3 + ((i * 3 + index * 2 + frame * 2) % 10);
    const y = 10 + ((i * 4 + index + frame) % 8);
    b.rect(x, y, 2, 1, ["#7df3d0", "#ffcf3f", "#ff7fb0"][(i + index) % 3]);
  }
  b.rect(1, 21, 15, 4, "#e9e4f5");
  b.rect(4, 20, 1, 3, INK);
  b.rect(3, 19, 3, 2, "#ff5c5c");
  b.rect(10, 22, 2, 2, "#ffcf3f");
  b.rect(13, 22, 2, 2, "#3f7fe0");
  b.rect(6, 28, 5, 3, INK);
}

export function drawProp(ctx: CanvasRenderingContext2D, prop: Prop) {
  prop.draw(new Brush(ctx));
}
