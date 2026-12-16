import { Brush, INK } from "@/game/art/brush";
import { GROUND, STREET_W } from "@/game/art/layout";

export const BRICK = ["#a4452f", "#8a3525", "#bb5a3e", "#6d281e"];
export const BRICK_WARM = ["#b7563a", "#9a432d", "#cf6f4e", "#7c3022"];

export function brickWall(b: Brush, x: number, y: number, w: number, h: number, c: string[]) {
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

export function windowFrame(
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

export function airConditioner(b: Brush, x: number, y: number) {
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

export interface ShopOptions {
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
export function shopFront(b: Brush, x: number, y: number, w: number, o: ShopOptions) {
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

export function paving(b: Brush, y: number, h: number) {
  b.rect(0, y, STREET_W, h, "#b9b2ab");
  for (let j = 0; j < h; j += 6)
    for (let i = -((j / 6) % 2) * 6; i < STREET_W; i += 12) {
      const r = b.rnd();
      const ph = Math.min(5, h - j);
      b.rect(i, y + j, 11, ph, r > 0.8 ? "#cac3bb" : r < 0.15 ? "#a59e98" : "#bfb8b1");
      b.rect(i, y + j, 11, 1, "#d3ccc4");
    }
}

export function curb(b: Brush, y: number) {
  b.rect(0, y, STREET_W, 6, INK);
  b.rect(0, y + 1, STREET_W, 4, "#d7d2cc");
  b.rect(0, y + 1, STREET_W, 1, "#f0ece6");
  for (let i = 0; i < STREET_W; i += 24) b.rect(i, y + 1, 1, 4, "#8d8782");
}

/** 아래쪽 건물의 옥상. 위쪽 길에서 내려다보인다 */
export function rooftop(b: Brush, x: number, w: number, top = 0) {
  const y = top - 24;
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

export function grass(b: Brush, x: number, y: number, w: number, h: number) {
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
export function roadRow(b: Brush, y0: number, crosswalkX: number) {
  paving(b, y0 + GROUND.sidewalk, GROUND.sidewalkH);
  const ty = y0 + GROUND.sidewalk + GROUND.sidewalkH - 14;
  b.rect(0, ty, STREET_W, 8, "#d9a21f");
  for (let i = 0; i < STREET_W; i += 8) {
    b.rect(i, ty, 7, 7, "#efbd35");
    for (let a = 1; a < 6; a += 2) b.rect(i + a, ty + 1, 1, 5, "#ffd968");
  }
  curb(b, y0 + GROUND.sidewalk + GROUND.sidewalkH);

  const ry = y0 + GROUND.road;
  b.rect(0, ry, STREET_W, GROUND.roadH, "#3d3b47");
  for (let i = 0; i < (STREET_W * GROUND.roadH) / 9; i++)
    b.rect(
      b.rnd() * STREET_W,
      ry + b.rnd() * GROUND.roadH,
      1 + (b.rnd() > 0.8 ? 1 : 0),
      1,
      ["#45434f", "#353340", "#4c4a57"][(b.rnd() * 3) | 0],
    );
  for (let i = 0; i < STREET_W; i += 40) b.rect(i, ry + 34, 22, 3, "#f2c230");
  // 횡단보도: 차가 다니는 방향과 나란한 가로줄이 길을 건너며 쌓인다
  b.rect(crosswalkX - 2, ry + 1, 60, GROUND.roadH - 2, "#3d3b47");
  for (let j = 4; j < GROUND.roadH - 6; j += 11) b.rect(crosswalkX, ry + j, 56, 6, "#e6e3ea");

  curb(b, ry + GROUND.roadH);
  paving(b, y0 + GROUND.lowerWalk, GROUND.lowerWalkH);
  grass(b, 0, y0 + GROUND.walkBottom, STREET_W, 300 - GROUND.walkBottom);
}

/** 두 길을 잇는 골목 바닥 */
export function lane(b: Brush, y0: number, x: number, w: number) {
  const top = y0 + GROUND.walkBottom;
  const bottom = y0 + 300 + GROUND.sidewalk;
  b.rect(x - 1, top, w + 2, bottom - top, INK);
  b.rect(x, top, w, bottom - top, "#b0a9a2");
  for (let y = top; y < bottom; y += 6)
    for (let i = 0; i < w; i += 12) {
      const r = b.rnd();
      b.rect(x + i, y, Math.min(11, w - i), 5, r > 0.8 ? "#cac3bb" : r < 0.15 ? "#a59e98" : "#bfb8b1");
      b.rect(x + i, y, Math.min(11, w - i), 1, "#d3ccc4");
    }
}
