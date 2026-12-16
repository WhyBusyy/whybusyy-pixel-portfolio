import { Brush, INK } from "@/game/art/brush";

/** 거리 전체 크기 (픽셀 칸 기준) */
export const STREET_W = 640;
export const STREET_H = 300;

/** 사람이 걸을 수 있는 세로 범위: 건물 앞 ~ 아래쪽 울타리 앞 */
export const WALK_TOP = 106;
export const WALK_BOTTOM = 262;
/** 오른쪽 공사 가림막 위치. 다음 골목이 생기면 옮긴다 */
export const FENCE_X = 566;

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
        const px = x + 6 + i * 18;
        b.rect(px, y + 7, 13, 16, INK);
        b.rect(px + 1, y + 8, 11, 14, "#ffffff");
        b.rect(px + 2, y + 9, 9, 6, color);
        b.rect(px + 2, y + 17, 9, 1, "#7c8196");
        b.rect(px + 2, y + 19, 6, 1, "#7c8196");
      });
    },
  });
}

/** 움직이지 않는 배경 전체: 건물 · 인도 · 차도 · 아래쪽 화단 */
export function drawStreet(ctx: CanvasRenderingContext2D) {
  const b = new Brush(ctx);
  b.rect(0, 0, STREET_W, SIDEWALK_Y, "#14111f");
  villa(b);
  b.rect(143, 0, 2, 104, "#2c2840");
  b.rect(142, 60, 8, 44, "#1c1830");
  pharmacy(b);
  b.rect(330, 0, 1, 104, "#2c2840");
  printShop(b);
  brickWall(b, 534, 0, STREET_W - 534, 104, BRICK);
  windowFrame(b, 548, 12, 34, 24);
  windowFrame(b, 598, 12, 34, 24, { grill: true });
  b.rect(534, 100, STREET_W - 534, 4, "#6e6a72");

  // 약국 돌출 간판
  b.rect(318, 48, 13, 36, INK);
  b.rect(319, 49, 11, 34, "#1d8f5a");
  b.rect(319, 49, 11, 1, "#37b87a");
  b.text("약", 325, 52, "#ffffff");
  b.text("국", 325, 66, "#ffffff");

  // 위쪽 인도와 점자 블록
  paving(b, SIDEWALK_Y, SIDEWALK_H);
  const ty = SIDEWALK_Y + SIDEWALK_H - 14;
  b.rect(0, ty, STREET_W, 8, "#d9a21f");
  for (let i = 0; i < STREET_W; i += 8) {
    b.rect(i, ty, 7, 7, "#efbd35");
    for (let a = 1; a < 6; a += 2) b.rect(i + a, ty + 1, 1, 5, "#ffd968");
  }
  curb(b, SIDEWALK_Y + SIDEWALK_H);

  // 차도
  b.rect(0, ROAD_Y, STREET_W, ROAD_H, "#3d3b47");
  for (let i = 0; i < (STREET_W * ROAD_H) / 9; i++)
    b.rect(
      b.rnd() * STREET_W,
      ROAD_Y + b.rnd() * ROAD_H,
      1 + (b.rnd() > 0.8 ? 1 : 0),
      1,
      ["#45434f", "#353340", "#4c4a57"][(b.rnd() * 3) | 0],
    );
  for (let i = 0; i < STREET_W; i += 40) b.rect(i, ROAD_Y + 34, 22, 3, "#f2c230");
  // 횡단보도: 차가 다니는 방향과 나란한 가로줄이 길을 건너며 쌓인다
  b.rect(296, ROAD_Y + 1, 60, ROAD_H - 2, "#3d3b47");
  for (let j = 4; j < ROAD_H - 6; j += 11) b.rect(298, ROAD_Y + j, 56, 6, "#e6e3ea");

  // 아래쪽 인도와 화단
  curb(b, ROAD_Y + ROAD_H);
  paving(b, LOWER_WALK_Y, LOWER_WALK_H);
  const gy = LOWER_WALK_Y + LOWER_WALK_H;
  b.rect(0, gy, STREET_W, STREET_H - gy, "#4f9a48");
  for (let i = 0; i < 700; i++)
    b.rect(b.rnd() * STREET_W, gy + b.rnd() * (STREET_H - gy), 1 + (b.rnd() > 0.5 ? 1 : 0), 1, b.rnd() > 0.5 ? "#63b357" : "#428540");
  for (let i = 0; i < 46; i++) {
    const x = 4 + b.rnd() * (STREET_W - 8);
    const y = gy + 8 + b.rnd() * (STREET_H - gy - 12);
    b.rect(x - 1, y - 1, 3, 1, ["#ffffff", "#ffb3c7", "#ffd55c"][(b.rnd() * 3) | 0]);
    b.rect(x, y - 2, 1, 3, "#fff3b0");
  }
}

/** 건물 사이에 늘어진 전선. 항상 맨 위에 그린다 */
export function drawWires(ctx: CanvasRenderingContext2D) {
  const b = new Brush(ctx);
  for (let i = 0; i < STREET_W; i++) {
    const d = ((i + 170) % 334) / 334;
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
  fence: {
    key: "fence",
    w: 80,
    h: 64,
    foot: [0, 62],
    draw: (b) => {
      b.rect(0, 0, 80, 62, INK);
      b.rect(1, 1, 78, 60, "#e9edf5");
      for (let i = 8; i < 80; i += 8) b.rect(i, 1, 1, 60, "#c3cad9");
      for (let i = -8; i < 80; i++) {
        const on = ((i + 8) / 8) % 2 < 1;
        for (let j = 0; j < 8; j++) {
          const px = i + j;
          if (px > 0 && px < 79) b.rect(px, 52 + j, 1, 1, on ? "#f2c230" : INK);
        }
      }
      b.rect(8, 12, 64, 30, INK);
      b.rect(9, 13, 62, 28, "#2563eb");
      b.text("다음 골목", 40, 15, "#ffffff");
      b.text("공사 중", 40, 28, "#ffe9a3");
    },
  },
} satisfies Record<string, Prop>;

export function drawProp(ctx: CanvasRenderingContext2D, prop: Prop) {
  prop.draw(new Brush(ctx));
}
