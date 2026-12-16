import { Brush, INK } from "@/game/art/brush";
import { BRICK, BRICK_WARM, airConditioner, brickWall, rooftop, shopFront, windowFrame } from "@/game/art/parts";

export function villa(b: Brush, name: string) {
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
  b.text(name, 70, 54, "#5a3a22", { size: "small" });

  b.rect(110, 66, 18, 22, INK);
  b.rect(111, 67, 16, 20, "#c7ccd8");
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 2; i++) {
      b.rect(112 + i * 8, 69 + j * 6, 6, 4, "#8b92a8");
      b.rect(113 + i * 8, 70 + j * 6, 3, 1, "#ffffff");
    }
  b.rect(0, 100, 140, 4, "#6e6a72");
}

export function pharmacy(b: Brush) {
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

export function printShop(b: Brush) {
  rooftop(b, 340, 184);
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

export function warehouse(b: Brush) {
  rooftop(b, 538, 180);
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

export function arcade(b: Brush) {
  rooftop(b, 90, 208);
  b.rect(92, 0, 204, 46, "#3a2d63");
  for (let i = 92; i < 296; i += 12) b.rect(i, 0, 1, 46, "#2c2150");
  windowFrame(b, 110, 10, 36, 24, { lit: true });
  windowFrame(b, 176, 10, 36, 24);
  windowFrame(b, 242, 10, 36, 24, { lit: true });
  b.rect(92, 42, 204, 4, "#ff7fb0");
  b.rect(92, 46, 204, 1, INK);
  shopFront(b, 92, 104, 204, {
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

export function cafe(b: Brush) {
  rooftop(b, 402, 208);
  brickWall(b, 404, 0, 204, 46, BRICK_WARM);
  windowFrame(b, 424, 10, 36, 24, { lit: true });
  windowFrame(b, 488, 10, 36, 24);
  windowFrame(b, 552, 10, 36, 24, { lit: true });
  b.rect(404, 42, 204, 4, "#f1d9b5");
  b.rect(404, 46, 204, 1, INK);
  shopFront(b, 404, 104, 204, {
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

/** 우체국: 낮은 단층 건물 */
export function postOffice(b: Brush) {
  b.rect(0, 16, 152, 30, "#f3ece2");
  b.rect(-2, 12, 156, 6, INK);
  b.rect(-1, 13, 154, 4, "#d9473f");
  for (let i = 8; i < 150; i += 12) b.rect(i, 24, 8, 3, "#e2d6c6");
  b.rect(0, 46, 152, 1, INK);
  shopFront(b, 0, 104, 152, {
    sign: "우체국",
    icon: (x, y) => {
      b.rect(x, y + 2, 12, 9, "#ffffff");
      for (let k = 0; k < 6; k++) {
        b.rect(x + k, y + 2 + k, 1, 1, "#a52f29");
        b.rect(x + 11 - k, y + 2 + k, 1, 1, "#a52f29");
      }
    },
    signColors: ["#d0433b", "#f07a6c", "#a52f29"],
    wall: ["#f7f0e6", "#e2d6c6"],
    glass: ["#dceaf6", "#f2f9ff", "#fff4d8"],
    frame: "#b9382f",
    door: 100,
    pane: 31,
    inside: (x, y, w) => {
      for (let r = 0; r < 2; r++)
        for (let i = 4; i < w - 12; i += 13) {
          const h = 6 + ((i * 3 + r * 5) % 5);
          b.rect(x + i, y + 17 + r * 12 - h, 10, h, "#d9a066");
          b.rect(x + i + 4, y + 17 + r * 12 - h, 2, h, "#f3d9ae");
        }
    },
  });
}

/** 극장 화면이 걸리는 자리 */
export const SCREEN = { x: 54, y: -8, w: 112, h: 48 };

/** 동네 극장: 골목에서 가장 큰 건물 */
export function cinema(b: Brush) {
  b.rect(-2, -42, 224, 90, INK);
  b.rect(0, -40, 220, 86, "#2f3868");
  for (let i = 6; i < 220; i += 14) b.rect(i, -40, 3, 86, "#3c4780");
  b.rect(0, -40, 220, 5, "#e8b64a");
  b.rect(0, -35, 220, 1, "#a87a1e");
  for (const x of [14, 186]) {
    b.rect(x, -24, 20, 60, INK);
    b.rect(x + 1, -23, 18, 58, "#8f2a3f");
    b.rect(x + 1, -23, 18, 2, "#c2485e");
    for (let k = 0; k < 4; k++) {
      const y = -16 + k * 13;
      b.rect(x + 8, y, 4, 8, "#ffd55c");
      b.rect(x + 6, y + 2, 8, 4, "#ffd55c");
    }
  }
  b.rect(SCREEN.x - 4, SCREEN.y - 4, SCREEN.w + 8, SCREEN.h + 8, INK);
  b.rect(SCREEN.x - 3, SCREEN.y - 3, SCREEN.w + 6, SCREEN.h + 6, "#e8b64a");
  shopFront(b, 0, 104, 220, {
    sign: "동네 극장",
    icon: (x, y) => {
      b.rect(x, y + 3, 12, 8, "#ffffff");
      for (let k = 0; k < 3; k++) b.rect(x + 1 + k * 4, y, 2, 3, "#ffffff");
      b.rect(x + 2, y + 6, 8, 2, "#8f2a3f");
    },
    signColors: ["#8f2a3f", "#c2485e", "#641a2a"],
    wall: ["#394377", "#2f3868"],
    glass: ["#4a3145", "#6b4a63", "#ffe1a0"],
    frame: "#e8b64a",
    door: 98,
    pane: 41,
    inside: (x, y, w) => {
      const posters = ["#e0604f", "#3f7fe0", "#f0b43c", "#37b87a", "#b490ff"];
      for (let i = 0; i < 5; i++) {
        const px = x + 8 + i * 41;
        if (px > x + w - 26) continue;
        b.rect(px, y + 6, 22, 21, INK);
        b.rect(px + 1, y + 7, 20, 19, "#fff6dc");
        b.rect(px + 3, y + 9, 16, 9, posters[i]);
        b.rect(px + 3, y + 20, 12, 1, "#6c738a");
        b.rect(px + 3, y + 22, 9, 1, "#6c738a");
      }
    },
  });
  // 간판 테두리 전구
  for (let i = 6; i < 216; i += 10) b.rect(i, 44, 3, 3, i % 20 === 6 ? "#fff3b0" : "#ffcf3f");
}

/** 페인트 가게: 처마에서 물감이 흘러내린다 */
export function paintShop(b: Brush) {
  b.rect(0, 0, 210, 46, "#eef0f4");
  for (let i = 0; i < 210; i += 14) b.rect(i, 0, 1, 46, "#d6dae4");
  windowFrame(b, 22, 14, 34, 20, { lit: true });
  windowFrame(b, 88, 14, 34, 20);
  windowFrame(b, 154, 14, 34, 20, { lit: true });
  const paints = ["#e0604f", "#f0913c", "#f0b43c", "#37b87a", "#3f7fe0", "#7a5bd6", "#e85d9c"];
  b.rect(-2, -6, 214, 9, INK);
  for (let i = 0; i < 210; i += 10) {
    const color = paints[(i / 10) % 7];
    const drip = 3 + ((i * 7) % 9);
    b.rect(i, -5, 10, 7, color);
    b.rect(i + 3, 2, 4, drip, color);
    b.rect(i + 4, 2 + drip, 2, 1, color);
  }
  b.rect(0, 46, 210, 1, INK);
  shopFront(b, 0, 104, 210, {
    sign: "페인트 가게",
    icon: (x, y) => {
      b.rect(x, y + 1, 11, 5, "#ffffff");
      b.rect(x + 5, y + 6, 2, 2, "#ffffff");
      b.rect(x + 4, y + 8, 4, 4, "#ffd55c");
    },
    signColors: ["#5b46b8", "#8570dd", "#402f8c"],
    wall: ["#f4f2fa", "#dcd8ea"],
    glass: ["#e8ecfb", "#ffffff", "#fff4d8"],
    frame: "#402f8c",
    door: 140,
    pane: 33,
    inside: (x, y, w) => {
      for (let r = 0; r < 2; r++)
        for (let i = 4; i < w - 10; i += 11) {
          b.rect(x + i, y + 8 + r * 12, 8, 8, "#aeb6c9");
          b.rect(x + i, y + 10 + r * 12, 8, 4, paints[(i + r * 3) % 7]);
        }
    },
  });
}

/** 시계탑. 종은 움직이는 소품으로 따로 건다 */
export function clockTower(b: Brush) {
  for (let k = 0; k < 16; k++) {
    b.rect(14 - k, -40 + k, 32 + k * 2, 1, INK);
    if (k > 0) b.rect(15 - k, -40 + k, 30 + k * 2, 1, k % 4 === 3 ? "#2c6e63" : "#3a8a7c");
  }
  b.rect(2, -24, 56, 128, INK);
  b.rect(4, -24, 52, 127, "#d8cdb8");
  for (let y = -20; y < 100; y += 10)
    for (let i = ((y / 10) % 2) * 7; i < 52; i += 14) b.rect(4 + i, y, 1, 9, "#bfb297");
  for (let y = -12; y < 100; y += 10) b.rect(4, y, 52, 1, "#bfb297");
  b.disc(30, -4, 15, INK);
  b.disc(30, -4, 13, "#fffaf0");
  for (const [x, y] of [[30, -15], [30, 6], [19, -4], [40, -4]]) b.rect(x, y, 1, 2, INK);
  b.rect(29, -12, 2, 9, INK);
  b.rect(30, -5, 7, 2, "#b5402f");
  // 종이 걸린 창
  b.rect(16, 18, 28, 28, INK);
  b.rect(18, 20, 24, 25, "#4a4560");
  b.rect(0, 50, 60, 5, INK);
  b.rect(1, 51, 58, 3, "#efe6d2");
  b.rect(19, 66, 22, 38, INK);
  b.rect(21, 68, 18, 36, "#8a5a34");
  b.rect(29, 68, 1, 36, "#6b4226");
  b.rect(34, 86, 2, 3, "#ffd55c");
}

/** 정비소: 낮고 넓다 */
export function garage(b: Brush) {
  b.rect(-2, 4, 204, 5, INK);
  b.rect(0, 8, 200, 38, "#7f93a8");
  for (let i = 0; i < 200; i += 5) b.rect(i, 8, 2, 38, "#6d8196");
  b.rect(0, 5, 200, 3, "#a9bccd");
  b.rect(0, 46, 200, 1, INK);
  shopFront(b, 0, 104, 200, {
    sign: "정비소",
    icon: (x, y) => {
      b.rect(x + 1, y + 1, 4, 4, "#ffffff");
      b.rect(x + 2, y, 2, 2, "#c96a1e");
      for (let k = 0; k < 7; k++) b.rect(x + 3 + k, y + 4 + k, 3, 2, "#ffffff");
    },
    signColors: ["#c9651a", "#f0954a", "#934510"],
    wall: ["#93a5b8", "#7f93a8"],
    glass: ["#39414f", "#515b6c", "#ffe1a0"],
    frame: "#d9dfe8",
    door: 150,
    pane: 46,
    inside: (x, y) => {
      for (const i of [8, 58, 104]) {
        b.disc(x + i + 6, y + 22, 7, "#1d212b");
        b.disc(x + i + 6, y + 22, 3, "#8b92a8");
      }
      for (let i = 0; i < 9; i++) b.rect(x + 34 + i * 14, y + 8, 2, 6 + ((i * 5) % 5), "#c3cad9");
    },
  });
}

/** 건축 사무소: 유리로 된 높은 건물 */
export function architectOffice(b: Brush) {
  b.rect(-2, -38, 164, 86, INK);
  b.rect(0, -36, 160, 82, "#e9edf2");
  for (let r = 0; r < 3; r++)
    for (let i = 0; i < 6; i++) {
      const [x, y] = [8 + i * 25, -30 + r * 25];
      b.rect(x, y, 20, 19, INK);
      const lit = (i * 3 + r) % 5 === 1;
      b.rect(x + 1, y + 1, 18, 17, lit ? "#ffe6a0" : "#8fc3d9");
      b.rect(x + 1, y + 1, 18, 4, lit ? "#fff3cf" : "#c4e4ef");
      for (let k = 0; k < 6; k++) b.rect(x + 4 + k, y + 14 - k, 1, 1, "#ffffff");
    }
  b.rect(0, 46, 160, 1, INK);
  shopFront(b, 0, 104, 160, {
    sign: "건축 사무소",
    icon: (x, y) => {
      for (let k = 0; k < 6; k++) b.rect(x + 5 - k, y + k * 2, 2 + k * 2, 2, "#ffffff");
      b.rect(x + 4, y + 6, 4, 4, "#1f6f78");
    },
    signColors: ["#1f6f78", "#3f9ba5", "#124a50"],
    wall: ["#f4f7fa", "#d9e0e8"],
    glass: ["#d7ecf3", "#f2fbff", "#fff4d8"],
    frame: "#124a50",
    door: 104,
    pane: 47,
    inside: (x, y) => {
      for (const i of [8, 54]) {
        b.rect(x + i, y + 9, 30, 13, "#2f6db5");
        b.rect(x + i + 3, y + 12, 12, 7, "#8fb8ea");
        b.rect(x + i + 4, y + 13, 10, 5, "#2f6db5");
        b.rect(x + i + 18, y + 12, 8, 1, "#ffffff");
        b.rect(x + i + 18, y + 15, 6, 1, "#ffffff");
        b.rect(x + i + 4, y + 22, 2, 9, "#8a5a34");
        b.rect(x + i + 24, y + 22, 2, 9, "#8a5a34");
      }
    },
  });
}

/** 포장마차 */
export function foodStall(b: Brush) {
  b.shadow(60, 104, 52);
  b.rect(4, 58, 3, 46, INK);
  b.rect(113, 58, 3, 46, INK);
  b.rect(7, 66, 106, 20, "#ffe9c2");
  for (let i = 10; i < 112; i += 16) b.rect(i, 66, 1, 20, "#e8c98f");
  b.rect(20, 70, 80, 1, "#8a5a34");
  for (const [i, c] of [[26, "#ffcf3f"], [52, "#ffcf3f"], [78, "#ffcf3f"]] as const) {
    b.rect(i, 62, 1, 5, INK);
    b.rect(i - 2, 67, 5, 5, INK);
    b.rect(i - 1, 68, 3, 3, c);
  }
  for (let i = 0; i < 120; i++) {
    const stripe = ((i / 12) | 0) % 2;
    b.rect(i, 42 - Math.round(Math.sin((i / 120) * Math.PI) * 10), 1, 22, stripe ? "#fff6e6" : "#e8672f");
  }
  for (let i = 0; i < 120; i++) {
    const top = 42 - Math.round(Math.sin((i / 120) * Math.PI) * 10);
    b.rect(i, top - 1, 1, 1, INK);
    b.rect(i, top + 22, 1, i % 12 < 2 || i % 12 > 9 ? 1 : 3, ((i / 12) | 0) % 2 ? "#fff6e6" : "#e8672f");
  }
  b.rect(34, 40, 52, 14, INK);
  b.rect(35, 41, 50, 12, "#fffaf0");
  b.text("포장마차", 60, 42, "#a8380f");
  b.rect(2, 84, 116, 20, INK);
  b.rect(3, 85, 114, 4, "#f0d2a0");
  b.rect(3, 89, 114, 14, "#b5673a");
  for (let i = 12; i < 116; i += 12) b.rect(i, 89, 1, 14, "#944f29");
  for (const i of [16, 50, 84]) {
    b.rect(i, 78, 20, 8, INK);
    b.rect(i + 1, 79, 18, 6, "#aeb6c9");
    b.rect(i + 2, 79, 16, 2, i === 50 ? "#e0604f" : "#f3d9ae");
  }
}

/** 약재상 서랍장 안쪽 자리 */
export const DRAWERS = { x: 9, y: 66, w: 58, h: 34 };

/** 약재상: 기와를 얹은 작은 한옥 */
export function herbShop(b: Brush) {
  for (let k = 0; k < 30; k++) {
    const half = 38 + Math.round(k * 0.55);
    b.rect(50 - half - 1, 14 + k, half * 2 + 2, 1, INK);
    b.rect(50 - half, 14 + k, half * 2, 1, k % 6 === 5 ? "#383d49" : "#555b6a");
  }
  for (let i = 4; i < 98; i += 7) b.rect(i, 18, 2, 26, "#6c7384");
  b.rect(10, 10, 80, 5, INK);
  b.rect(11, 11, 78, 3, "#7b8294");
  // 처마 끝은 위로 살짝 들린다
  for (const [x, s] of [[-5, 1], [99, -1]] as const) {
    b.rect(x, 40, 6, 5, INK);
    b.rect(x + (s > 0 ? 0 : 3), 37, 3, 4, INK);
  }
  b.rect(0, 45, 100, 59, INK);
  b.rect(2, 46, 96, 58, "#f0e4c8");
  for (const x of [2, 68, 94]) b.rect(x, 46, 4, 58, "#7a4f30");
  b.rect(2, 60, 96, 3, "#7a4f30");
  b.rect(26, 46, 48, 14, INK);
  b.rect(27, 47, 46, 12, "#5a3a22");
  b.text("약재상", 50, 48, "#ffe9b8");
  const { x, y, w, h } = DRAWERS;
  b.rect(x - 2, y - 2, w + 4, h + 4, INK);
  b.rect(x, y, w, h, "#a86f42");
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 6; c++) {
      const [dx, dy] = [x + 1 + c * 9.5, y + 1 + r * 8.3];
      b.rect(dx, dy, 9, 7, "#8a5731");
      b.rect(dx + 1, dy + 1, 7, 5, "#c08a58");
      b.rect(dx + 4, dy + 4, 1, 1, "#ffd55c");
    }
  b.rect(73, 66, 20, 38, INK);
  b.rect(74, 67, 18, 37, "#e8d7ae");
  for (let i = 0; i < 18; i += 6) b.rect(74 + i, 67, 1, 37, "#7a4f30");
  for (let i = 0; i < 37; i += 9) b.rect(74, 67 + i, 18, 1, "#7a4f30");
  b.rect(0, 101, 100, 3, "#8d8782");
}
