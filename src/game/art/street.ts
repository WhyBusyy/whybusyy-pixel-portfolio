import { Brush, INK } from "@/game/art/brush";
import {
  arcade,
  architectOffice,
  cafe,
  cinema,
  clockTower,
  foodStall,
  garage,
  herbShop,
  paintShop,
  pharmacy,
  postOffice,
  printShop,
  villa,
  warehouse,
} from "@/game/art/buildings";
import { GROUND, LANES, ORIGIN, POLES, POND, ROWS, STREET_H, STREET_W } from "@/game/art/layout";
import { grass, lane, roadRow } from "@/game/art/parts";

/** 줄마다 횡단보도를 놓을 x */
const CROSSWALKS = [333, 726, 240];

/** 건물과 그 건물이 서는 자리. 앞에 적은 것이 먼저 그려진다 */
const BUILDINGS: [keyof typeof ORIGIN, (b: Brush) => void][] = [
  ["villa", (b) => villa(b, "행복빌라")],
  ["deploy", postOffice],
  ["matching", pharmacy],
  ["webinar", cinema],
  ["design", paintShop],
  ["villaEast", (b) => villa(b, "장미빌라")],
  ["stall", foodStall],
  ["cafe", cafe],
  ["meeting", clockTower],
  ["cms", printShop],
  ["arcade", arcade],
  ["catalog", herbShop],
  ["speed", garage],
  ["architecture", architectOffice],
  ["editor", warehouse],
];

function pharmacySideSign(b: Brush) {
  b.rect(318, 48, 13, 36, INK);
  b.rect(319, 49, 11, 34, "#1d8f5a");
  b.rect(319, 49, 11, 1, "#37b87a");
  b.text("약", 325, 52, "#ffffff");
  b.text("국", 325, 66, "#ffffff");
}

function pond(b: Brush) {
  const { x, y, r } = POND;
  b.disc(x, y, r + 5, "#8d8782", 0.5);
  b.disc(x, y - 1, r + 4, "#d7d2cc", 0.5);
  b.disc(x, y, r + 1, INK, 0.5);
  b.disc(x, y, r, "#4aa3d6", 0.5);
  b.disc(x - 4, y - 3, r - 10, "#62b8e6", 0.5);
  for (let i = 0; i < 14; i++)
    b.rect(x - 34 + b.rnd() * 64, y - 14 + b.rnd() * 26, 5 + b.rnd() * 5, 1, "#a9dcf5");
  for (const [dx, dy] of [[-30, 8], [26, -9], [14, 13]]) {
    b.disc(x + dx, y + dy, 5, "#2f7f4d", 0.5);
    b.disc(x + dx, y + dy, 4, "#5bbb6a", 0.5);
    b.rect(x + dx, y + dy - 2, 2, 2, "#ffb3c7");
  }
}

/** 시계탑 둘레의 돌바닥 */
function plaza(b: Brush, x: number, y: number, w: number, h: number) {
  b.rect(x - 1, y - 1, w + 2, h + 1, INK);
  for (let j = 0; j < h; j += 8)
    for (let i = 0; i < w; i += 8) {
      const light = (i / 8 + j / 8) % 2 === 0;
      b.rect(x + i, y + j, Math.min(8, w - i), Math.min(8, h - j), light ? "#d8d0c4" : "#c6bdb0");
    }
}

/** 움직이지 않는 배경 전체 */
export function drawStreet(ctx: CanvasRenderingContext2D) {
  const b = new Brush(ctx);
  grass(b, 0, 0, STREET_W, STREET_H);
  ROWS.forEach((y, i) => roadRow(b, y, CROSSWALKS[i]));
  LANES.forEach((lanes, i) => lanes.forEach(([x, w]) => lane(b, ROWS[i], x, w)));
  plaza(b, 656, ROWS[1] + 60, 152, GROUND.sidewalk - 60);
  pond(b);
  // 건물은 저마다 자기 원점을 기준으로 그린다
  const at = ([x, y]: [number, number], draw: (b: Brush) => void) => {
    ctx.save();
    ctx.translate(x, y);
    draw(b);
    ctx.restore();
  };
  for (const [place, draw] of BUILDINGS) at(ORIGIN[place], draw);
  at(ORIGIN.matching, pharmacySideSign);
}

/** 전봇대 사이에 늘어진 전선. 항상 맨 위에 그린다 */
export function drawWires(ctx: CanvasRenderingContext2D) {
  const b = new Brush(ctx);
  const ends = [-150, ...POLES.map(([x]) => x), STREET_W + 150];
  for (let i = 0; i < ends.length - 1; i++) {
    // 극장 화면 앞은 전선이 가리지 않게 비워 둔다
    if (ends[i] > ORIGIN.webinar[0] - 40 && ends[i] < ORIGIN.webinar[0] + 40) continue;
    const span = ends[i + 1] - ends[i];
    for (let k = 0; k < span; k++) {
      const d = k / span;
      const sag = 4 * d * (1 - d);
      b.rect(ends[i] + k, 44 + Math.round(14 * sag), 1, 1, INK);
      b.rect(ends[i] + k, 49 + Math.round(18 * sag), 1, 1, INK);
    }
  }
}
