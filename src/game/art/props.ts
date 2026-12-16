import { Brush, INK } from "@/game/art/brush";
import { DRAWERS, SCREEN } from "@/game/art/buildings";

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
      b.disc(x, y - 21, 13, "#3f9e5a");
      b.disc(x - 8, y - 15, 7, "#2f7f4d");
      b.disc(x + 8, y - 15, 7, "#2f7f4d");
      b.disc(x - 2, y - 23, 10, "#5bbb6a");
      b.disc(x - 4, y - 27, 5, "#8bd97e");
      for (const [dx, dy] of [[4, -18], [-8, -16], [7, -24], [0, -14], [9, -13]])
        b.rect(x + dx, y + dy, 2, 1, "#8bd97e");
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
  picket: {
    key: "picket",
    w: 44,
    h: 20,
    foot: [0, 19],
    draw: (b) => {
      b.rect(0, 5, 44, 4, INK);
      b.rect(0, 12, 44, 4, INK);
      b.rect(0, 6, 44, 2, "#e9edf5");
      b.rect(0, 13, 44, 2, "#e9edf5");
      for (let i = 1; i < 44; i += 8) {
        b.rect(i, 0, 6, 20, INK);
        b.rect(i + 1, 1, 4, 18, "#ffffff");
        b.rect(i + 1, 17, 4, 2, "#c3cad9");
      }
    },
  },
  practiceRoom: {
    key: "practice-room",
    w: 28,
    h: 46,
    foot: [14, 45],
    block: [26, 6],
    draw: (b) => {
      b.rect(0, 4, 28, 42, INK);
      b.rect(1, 5, 26, 40, "#2f6f8f");
      b.rect(1, 5, 26, 3, "#5a9dbd");
      b.rect(9, 0, 10, 5, INK);
      b.rect(10, 1, 8, 3, "#3ddc84");
      b.rect(4, 11, 20, 18, INK);
      b.rect(5, 12, 18, 16, "#ffe9b0");
      b.rect(5, 12, 18, 4, "#fff8dc");
      // 안에 놓인 모니터
      b.rect(9, 18, 10, 7, INK);
      b.rect(10, 19, 8, 5, "#8fb4ff");
      b.rect(12, 25, 4, 3, INK);
      b.rect(4, 32, 20, 10, "#235770");
      b.rect(21, 35, 2, 3, "#ffd55c");
    },
  },
  mailbox: {
    key: "mailbox",
    w: 16,
    h: 24,
    foot: [8, 23],
    block: [14, 4],
    draw: (b) => {
      b.rect(0, 2, 16, 22, INK);
      b.rect(2, 0, 12, 3, INK);
      b.rect(1, 3, 14, 18, "#d9473f");
      b.rect(3, 1, 10, 2, "#f07a6c");
      b.rect(1, 3, 14, 2, "#f07a6c");
      b.rect(3, 8, 10, 3, INK);
      b.rect(5, 14, 6, 4, "#ffffff");
      b.rect(2, 21, 12, 2, "#4a2a2a");
    },
  },
  envelope: {
    key: "envelope",
    w: 13,
    h: 9,
    foot: [6, 8],
    draw: (b) => {
      b.rect(0, 0, 13, 9, INK);
      b.rect(1, 1, 11, 7, "#fffaf0");
      for (let k = 0; k < 5; k++) {
        b.rect(1 + k, 1 + k, 1, 1, "#b9a98c");
        b.rect(11 - k, 1 + k, 1, 1, "#b9a98c");
      }
      b.rect(6, 4, 1, 2, "#d9473f");
    },
  },
  notice: {
    key: "notice",
    w: 34,
    h: 36,
    foot: [17, 35],
    block: [30, 4],
    draw: (b) => {
      b.rect(5, 26, 3, 10, INK);
      b.rect(26, 26, 3, 10, INK);
      b.rect(0, 0, 34, 27, INK);
      b.rect(1, 1, 32, 25, "#eafff4");
      b.rect(1, 1, 32, 5, "#1d8f5a");
      for (let i = 0; i < 4; i++) {
        b.rect(4, 9 + i * 4, 3, 2, "#22a565");
        b.rect(9, 9 + i * 4, 20 - ((i * 5) % 9), 2, "#6c738a");
      }
    },
  },
  bell: {
    key: "bell",
    w: 15,
    h: 17,
    foot: [7, 0],
    draw: (b) => {
      b.rect(6, 0, 3, 3, INK);
      b.rect(3, 2, 9, 4, INK);
      b.rect(2, 5, 11, 7, INK);
      b.rect(0, 11, 15, 3, INK);
      b.rect(4, 3, 7, 3, "#ffd55c");
      b.rect(3, 6, 9, 6, "#f0b43c");
      b.rect(4, 4, 2, 7, "#fff0b0");
      b.rect(1, 12, 13, 1, "#cf932a");
      b.rect(6, 14, 3, 3, INK);
    },
  },
  carHeavy: {
    key: "car-heavy",
    w: 66,
    h: 60,
    foot: [33, 58],
    draw: (b) => {
      drawCar(b, 26, "#5bb9e8", "#3a91bf");
      for (const [x, y, w, h, c] of [
        [14, 14, 18, 14, "#d08f55"],
        [32, 10, 20, 18, "#b5673a"],
        [18, 2, 16, 12, "#8a5be0"],
        [35, 0, 12, 10, "#e8645a"],
      ] as const) {
        b.rect(x, y, w, h, INK);
        b.rect(x + 1, y + 1, w - 2, h - 2, c);
        b.rect(x + 1, y + 1, w - 2, 2, "#f3d9ae");
      }
    },
  },
  carLight: {
    key: "car-light",
    w: 66,
    h: 34,
    foot: [33, 32],
    draw: (b) => drawCar(b, 0, "#5bb9e8", "#3a91bf"),
  },
  carYellow: {
    key: "car-yellow",
    w: 66,
    h: 34,
    foot: [33, 32],
    draw: (b) => drawCar(b, 0, "#f0b43c", "#cf8f22"),
  },
  duck: {
    key: "duck",
    w: 14,
    h: 11,
    foot: [7, 10],
    draw: (b) => {
      b.rect(0, 4, 10, 6, INK);
      b.rect(1, 5, 8, 4, "#ffffff");
      b.rect(7, 0, 6, 7, INK);
      b.rect(8, 1, 4, 5, "#ffffff");
      b.rect(10, 2, 1, 1, INK);
      b.rect(12, 3, 2, 2, "#f0913c");
    },
  },
} satisfies Record<string, Prop>;

/** 왼쪽이 뒤, 오른쪽이 앞인 작은 자동차 */
function drawCar(b: Brush, y: number, body: string, shade: string) {
  b.ctx.globalAlpha = 0.3;
  b.rect(4, y + 28, 60, 5, "#0d0b16");
  b.ctx.globalAlpha = 1;
  b.rect(13, y, 36, 14, INK);
  b.rect(14, y + 1, 34, 12, body);
  b.rect(17, y + 3, 13, 9, INK);
  b.rect(18, y + 4, 11, 8, "#bfe0f2");
  b.rect(32, y + 3, 13, 9, INK);
  b.rect(33, y + 4, 11, 8, "#bfe0f2");
  b.rect(1, y + 11, 64, 15, INK);
  b.rect(2, y + 12, 62, 12, body);
  b.rect(2, y + 20, 62, 4, shade);
  b.rect(60, y + 14, 4, 4, "#fff3b0");
  b.rect(2, y + 14, 3, 4, "#e8645a");
  b.rect(30, y + 15, 5, 1, INK);
  for (const x of [15, 50]) {
    b.disc(x, y + 25, 7, INK);
    b.disc(x, y + 25, 3, "#b9bfcc");
  }
}

/** 페인트 가게 앞 색판. 고치기 전에는 파란색이 판마다 조금씩 다르다 */
export const SWATCH_COUNT = 6;
const OLD_BLUES = ["#3f7fe0", "#6f9bd6", "#1f4fbd", "#7fb0f0", "#3558a8", "#4aa0d8"];

export function drawSwatch(ctx: CanvasRenderingContext2D, index: number, unified: boolean) {
  const b = new Brush(ctx);
  const color = unified ? "#2563eb" : OLD_BLUES[index];
  b.rect(3, 20, 2, 12, INK);
  b.rect(13, 20, 2, 12, INK);
  b.rect(0, 0, 18, 24, INK);
  b.rect(1, 1, 16, 22, "#ffffff");
  b.rect(3, 3, 12, 10, color);
  // 글자 줄도 고치기 전에는 길이와 높이가 제각각이다
  const y = unified ? 15 : 14 + (index % 3);
  b.rect(3, y, unified ? 10 : 6 + (index % 4) * 2, 2, "#4b5563");
  b.rect(3, y + 3, 7, 1, "#aeb6c9");
}

/** 약재상 앞에 쌓인 약재 주머니 */
export const HERB_COLORS = ["#5bbb6a", "#e0604f", "#f0b43c", "#8a5be0"];

export function drawHerb(ctx: CanvasRenderingContext2D, color: string) {
  const b = new Brush(ctx);
  b.rect(2, 4, 12, 11, INK);
  b.rect(4, 1, 8, 4, INK);
  b.rect(3, 5, 10, 9, "#e9dcc2");
  b.rect(5, 2, 6, 2, "#e9dcc2");
  b.rect(4, 4, 8, 1, "#7a4f30");
  b.rect(5, 7, 6, 5, color);
}

/** 정리를 마친 서랍에 붙는 이름표. 같은 약재끼리 한 줄에 모인다 */
export function drawDrawerLabels(ctx: CanvasRenderingContext2D) {
  const b = new Brush(ctx);
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 6; c++) {
      b.rect(2 + c * 9.5, 2 + r * 8.3, 7, 4, "#fffaf0");
      b.rect(3 + c * 9.5, 3 + r * 8.3, 5, 2, HERB_COLORS[r]);
    }
}
export const LABEL_SIZE = { w: DRAWERS.w, h: DRAWERS.h };

/** 건축 사무소 앞 부품 */
export const BLOCK_COLORS = ["#e0604f", "#f0b43c", "#37b87a"];

export function drawBlock(ctx: CanvasRenderingContext2D, color: string) {
  const b = new Brush(ctx);
  b.rect(0, 0, 16, 13, INK);
  b.rect(1, 1, 14, 11, color);
  b.rect(1, 1, 14, 3, "#ffffff55");
  b.rect(5, 6, 6, 3, "#1f1b2e55");
}

/** 극장 화면. 0 은 꺼진 화면, 1·2 는 번갈아 나오는 생방송 */
export function drawScreen(ctx: CanvasRenderingContext2D, frame: 0 | 1 | 2) {
  const b = new Brush(ctx);
  const { w, h } = SCREEN;
  if (frame === 0) {
    b.rect(0, 0, w, h, "#171426");
    for (let k = 0; k < 20; k++) b.rect(10 + k, 30 - k, 3, 1, "#2a2540");
    return;
  }
  b.rect(0, 0, w, h, "#cfe6f5");
  b.rect(0, 34, w, 14, "#8fb3c9");
  // 발표 자료와 발표하는 사람
  b.rect(46, 5, 58, 30, INK);
  b.rect(47, 6, 56, 28, "#ffffff");
  const bars = frame === 1 ? [8, 14, 11, 19] : [10, 12, 16, 22];
  bars.forEach((bar, i) => b.rect(53 + i * 12, 31 - bar, 8, bar, ["#3f7fe0", "#37b87a", "#f0b43c", "#e0604f"][i]));
  b.disc(25, 18, 7, "#3a2a20");
  b.rect(20, 17, 10, 8, "#ffd5b0");
  b.rect(22, 20, 1, 2, INK);
  b.rect(27, 20, 1, 2, INK);
  b.rect(23, 23, 4, frame === 1 ? 1 : 2, "#b5402f");
  b.rect(16, 27, 18, 21, "#2f3868");
  b.rect(23, 27, 4, 8, "#ffffff");
  b.rect(3, 3, 27, 9, "#d9302f");
  b.text("LIVE", 17, 4, "#ffffff", { size: "small" });
}

/** 오락기 한 대. 켜진 화면이 두 장이라 번갈아 깜빡인다 */
export const MACHINE_W = 17;
export const MACHINE_H = 34;
const MACHINE_COLORS = ["#3f7fe0", "#e8645a", "#2fa577", "#f0b43c", "#e85d9c", "#5bb9e8", "#8a5be0", "#e07b39"];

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
