import { Brush, INK } from "@/game/art/brush";

/** 캐릭터 한 프레임 크기. 발 위치는 (FOOT_X, FOOT_Y) */
export const CHAR_W = 24;
export const CHAR_H = 32;
export const FOOT_X = 11;
export const FOOT_Y = 29;

/**
 * 프레임 순서 (가로 한 줄)
 * 0 앞 정지 · 1 앞 숨쉬기 · 2 앞 걷기A · 3 앞 걷기B
 * 4 뒤 정지 · 5 뒤 걷기A · 6 뒤 걷기B
 * 7 옆 정지 · 8 옆 걷기A · 9 옆 걷기B (오른쪽을 봄, 왼쪽은 뒤집어 씀)
 * 10 앉기 · 11 앉아서 마시기
 */
export const CHAR_FRAMES = 12;

export interface Look {
  hair: [string, string];
  top: [string, string];
  pants: [string, string];
  /** 목과 가슴 가운데 색 (넥타이·사원증 줄) */
  neck?: string;
  /** 가슴 카드 색 */
  badge?: string;
  longHair?: boolean;
  cap?: string;
  bag?: string;
  coat?: string;
}

const FRONT = [
  "....oooooo....",
  "..oohhhhhhoo..",
  ".ohhHHhhhhhho.",
  ".ohHhhhhhhhho.",
  ".ohhhhhhhhhho.",
  ".ohhshhsshsho.",
  ".ohssssssssho.",
  ".oswessssewso.",
  ".oswessssewso.",
  "..osbssssbso..",
  "...osssssso...",
  "...oosSSsoo...",
  "..ojjlSSljjo..",
  ".ojjjjlljjjjo.",
  ".ojjjjlljjjjo.",
  ".ojojjwwjjojo.",
  ".ojojjwwjjojo.",
  ".ojojjjjjjojo.",
  ".osoJJJJJJoso.",
  "..oooooooooo..",
  "..oppppppppo..",
  "..opppoopppo..",
  "..oppo..oppo..",
  "..oPpo..oPpo..",
  "..oPpo..oPpo..",
  "..okko..okko..",
  ".okkko..okkko.",
  ".oooo....oooo.",
];

const BACK = FRONT.map((row, j) => {
  if (j >= 5 && j <= 8) return ".ohhhhhhhhhho.";
  if (j === 9) return "..ohhhhhhhho..";
  if (j >= 12 && j <= 16) return row.replace(/[lSw]/g, "j");
  return row;
});

const SIDE = [
  "....oooooo....",
  "..oohhhhhhoo..",
  ".ohhhhhHHhhho.",
  ".ohhhhhhhhhho.",
  ".ohhhhhhhhhho.",
  ".ohhhhhsshsho.",
  ".ohhhhssssso..",
  ".ohhhsssweso..",
  ".ohhhsssweso..",
  "..ohhssssbso..",
  "...osssssso...",
  "....osSSso....",
  "...ojjjjljo...",
  "...ojjjjjlo...",
  "...ojjjjjjo...",
  "...ojjoojjo...",
  "...ojoJJojo...",
  "...ojoJJojo...",
  "...ojossojo...",
  "...oooooooo...",
  "...oppppppo...",
  "...oppppppo...",
  "....oppppo....",
  "....oppPpo....",
  "....oppPpo....",
  "....okkkko....",
  "....okkkkko...",
  "....ooooooo...",
];

const SIDE_STRIDE = [
  ...SIDE.slice(0, 22),
  "...oppooPPo...",
  "..oppo..oPPo..",
  "..oppo..oPPo..",
  "..okko..okko..",
  "..okkko.okkko.",
  "..ooooo.ooooo.",
];

/** 한쪽 다리(왼쪽 0 · 오른쪽 1)를 두 칸 들어 올린 걷기 자세 */
function liftLeg(rows: string[], side: 0 | 1) {
  const half = (r: string, s: 0 | 1) => (s === 0 ? r.slice(0, 7) : r.slice(7));
  return rows.map((row, j) => {
    if (j < 22) return row;
    const lifted = half(rows[j + 2] ?? "..............", side);
    return side === 0 ? lifted + half(row, 1) : half(row, 0) + lifted;
  });
}

const swapStride = (rows: string[]) =>
  rows.map((r, j) =>
    j < 22 ? r : r.replace(/[pP]/g, (c) => (c === "p" ? "P" : "p")),
  );

type Facing = "front" | "back" | "side";

interface Pose {
  rows: string[];
  facing: Facing;
  breathe?: boolean;
  /** 벤치에 앉은 자세. 컵은 무릎 위(low) 또는 입 앞(high)에 든다 */
  sit?: "low" | "high";
}

const POSES: Pose[] = [
  { rows: FRONT, facing: "front" },
  { rows: FRONT, facing: "front", breathe: true },
  { rows: liftLeg(FRONT, 0), facing: "front" },
  { rows: liftLeg(FRONT, 1), facing: "front" },
  { rows: BACK, facing: "back" },
  { rows: liftLeg(BACK, 0), facing: "back" },
  { rows: liftLeg(BACK, 1), facing: "back" },
  { rows: SIDE, facing: "side" },
  { rows: SIDE_STRIDE, facing: "side" },
  { rows: swapStride(SIDE_STRIDE), facing: "side" },
  { rows: FRONT, facing: "front", sit: "low" },
  { rows: FRONT, facing: "front", sit: "high" },
];

function drawPose(
  b: Brush,
  x: number,
  y: number,
  look: Look,
  { rows, facing, breathe, sit }: Pose,
) {
  const colors: Record<string, string> = {
    o: INK,
    h: look.hair[0],
    H: look.hair[1],
    s: "#ffd5b0",
    S: "#e8ad84",
    w: "#ffffff",
    e: "#241f38",
    b: "#f5a08c",
    j: look.top[0],
    J: look.top[1],
    l: look.neck ?? "#ffd5b0",
    p: look.pants[0],
    P: look.pants[1],
    k: "#15131c",
  };
  b.shadow(x, y, 8);

  const draw = (from: number, to: number, dy: number) => {
    for (let j = from; j < to; j++)
      for (let i = 0; i < 14; i++) {
        const key = rows[j][i];
        // 얼굴의 w 는 눈 흰자, 가슴의 w 는 카드
        const color = key === "w" && j > 11 ? (look.badge ?? look.top[0]) : colors[key];
        if (color) b.rect(x - 7 + i, y - 27 + j + dy, 1, 1, color);
      }
  };
  const dy = sit ? 4 : breathe ? 1 : 0;
  draw(sit ? 24 : 19, 28, 0);
  if (sit) draw(19, 21, 3);
  draw(0, 19, dy);
  if (sit) {
    const cy = y + (sit === "high" ? -12 : -6);
    b.rect(x - 3, cy, 6, 6, INK);
    b.rect(x - 2, cy + 1, 4, 4, "#ffffff");
    b.rect(x - 2, cy + 2, 4, 1, "#c98a5a");
  }
  const top = y + dy;

  if (look.longHair) {
    const sides = facing === "side" ? [-7] : [-7, 5];
    for (const s of sides) {
      b.rect(x + s, top - 22, 2, 13, INK);
      b.rect(x + s + (s < 0 ? 1 : 0), top - 22, 1, 12, look.hair[0]);
    }
    if (facing === "back") b.rect(x - 5, top - 18, 10, 8, look.hair[0]);
  }
  if (look.cap) {
    b.rect(x - 6, top - 27, 12, 5, INK);
    b.rect(x - 5, top - 26, 10, 3, look.cap);
    b.rect(x - 7, top - 23, facing === "side" ? 16 : 14, 2, INK);
    b.rect(x - 6, top - 23, facing === "side" ? 14 : 12, 1, look.cap);
  }
  if (look.coat) {
    b.rect(x - 6, top - 9, 12, 6, INK);
    b.rect(x - 5, top - 9, 10, 5, look.coat);
    if (facing === "front") b.rect(x, top - 9, 1, 5, "#c9d3e0");
  }
  if (look.bag) {
    b.rect(x + 6, top - 12, 6, 9, INK);
    b.rect(x + 7, top - 11, 4, 7, look.bag);
    b.rect(x + 8, top - 14, 2, 3, INK);
  }
}

export function drawCharacterSheet(ctx: CanvasRenderingContext2D, look: Look) {
  const b = new Brush(ctx);
  POSES.forEach((pose, i) => drawPose(b, i * CHAR_W + FOOT_X, FOOT_Y, look, pose));
}

export const LOOKS = {
  player: {
    hair: ["#1d1a26", "#4a4560"],
    top: ["#33303f", "#23202e"],
    pants: ["#46587f", "#35456a"],
    neck: "#2563eb",
    badge: "#ffffff",
  },
  pharmacist: {
    hair: ["#5b3524", "#8a563c"],
    top: ["#f4f6fb", "#d5dce8"],
    pants: ["#5d6f95", "#4a5a7c"],
    neck: "#1d8f5a",
    badge: "#1d8f5a",
    coat: "#f4f6fb",
  },
  customerA: {
    hair: ["#7b2f3a", "#b1525e"],
    top: ["#f0b43c", "#cf932a"],
    pants: ["#39486e", "#2d3a5a"],
    longHair: true,
  },
  customerB: {
    hair: ["#8f8a90", "#c2bdc4"],
    top: ["#8a4f9e", "#6f3d80"],
    pants: ["#5a5264", "#494252"],
  },
  customerC: {
    hair: ["#2f4a3c", "#537a64"],
    top: ["#5cc2b0", "#449a8b"],
    pants: ["#3b4668", "#2e3752"],
  },
  customerD: {
    hair: ["#3a2a20", "#6b4f3c"],
    top: ["#e0604f", "#b84a3b"],
    pants: ["#3f5a4a", "#33493c"],
    neck: "#ffffff",
    cap: "#e0604f",
  },
  printer: {
    hair: ["#c98a3a", "#ecb863"],
    top: ["#fff3dc", "#e0cfab"],
    pants: ["#34435f", "#293650"],
    neck: "#2563eb",
    longHair: true,
  },
  repA: {
    hair: ["#2e3a52", "#55688c"],
    top: ["#4f86d9", "#396bb5"],
    pants: ["#2d3248", "#23273a"],
    neck: "#ffffff",
    bag: "#8a5a34",
  },
  repB: {
    hair: ["#4a2f22", "#7a5540"],
    top: ["#4f86d9", "#396bb5"],
    pants: ["#2d3248", "#23273a"],
    neck: "#ffffff",
    bag: "#8a5a34",
  },
  customerE: {
    hair: ["#1f2a44", "#43557f"],
    top: ["#f2f0ea", "#d3cfc4"],
    pants: ["#7a5a44", "#634734"],
  },
  inspector: {
    hair: ["#3b3b46", "#666675"],
    top: ["#e07b39", "#b95f27"],
    pants: ["#39486e", "#2d3a5a"],
    neck: "#ffe38a",
    badge: "#ffe38a",
    cap: "#f0b43c",
  },
  visitorA: {
    hair: ["#6a3f5f", "#95658a"],
    top: ["#9fc2ff", "#7ba3e6"],
    pants: ["#3a3a4c", "#2b2b3a"],
    longHair: true,
    bag: "#ffffff",
  },
  visitorB: {
    hair: ["#2a2a30", "#55555f"],
    top: ["#a9e3c2", "#83c7a1"],
    pants: ["#4a4f6b", "#3a3f58"],
    bag: "#ffffff",
  },
  visitorC: {
    hair: ["#8a5a2f", "#b5834f"],
    top: ["#ffd55c", "#e0b336"],
    pants: ["#4d5a44", "#3d4836"],
    bag: "#ffffff",
  },
  keeper: {
    hair: ["#4a3a30", "#75604f"],
    top: ["#b5672f", "#934f1f"],
    pants: ["#3d4a5c", "#303b4a"],
    neck: "#ffffff",
    cap: "#4a5a7c",
  },
  gamer: {
    hair: ["#2f6f8f", "#5a9dbd"],
    top: ["#ff8fb0", "#dd6a8e"],
    pants: ["#4a3f78", "#3a3160"],
  },
  barista: {
    hair: ["#3c2a22", "#6b4a3a"],
    top: ["#ffffff", "#dcd6cc"],
    pants: ["#39302d", "#2b2422"],
    neck: "#6b4226",
    badge: "#6b4226",
    coat: "#6b4226",
  },
  postman: {
    hair: ["#3a2a20", "#6b4f3c"],
    top: ["#3f6fc0", "#2f5699"],
    pants: ["#2d3a5a", "#222c46"],
    neck: "#ffffff",
    cap: "#d9473f",
    bag: "#a8652f",
  },
  usher: {
    hair: ["#2a2230", "#564a60"],
    top: ["#8f2a3f", "#6f1d30"],
    pants: ["#2b2433", "#201a28"],
    neck: "#ffd55c",
    badge: "#ffd55c",
  },
  painter: {
    hair: ["#b5542f", "#dd8058"],
    top: ["#f4f2fa", "#d5d0e4"],
    pants: ["#5b46b8", "#46359a"],
    cap: "#f4f2fa",
    longHair: true,
  },
  colleague: {
    hair: ["#4a3428", "#7a5a48"],
    top: ["#6fb08a", "#558f6d"],
    pants: ["#3f4458", "#323649"],
    neck: "#ffffff",
  },
  mechanic: {
    hair: ["#1f1d24", "#4a4752"],
    top: ["#4a78a8", "#375d85"],
    pants: ["#4a78a8", "#375d85"],
    neck: "#e08a45",
    cap: "#c9651a",
  },
  architect: {
    hair: ["#2b2622", "#5c534b"],
    top: ["#1f6f78", "#16545b"],
    pants: ["#4b4a52", "#3a3940"],
    neck: "#ffffff",
    cap: "#ffd23f",
  },
  herbalist: {
    hair: ["#d8d4da", "#f2eff4"],
    top: ["#7a9a6a", "#5f7d51"],
    pants: ["#e9dcc2", "#cfc0a0"],
    neck: "#ffffff",
  },
  tester: {
    hair: ["#25324a", "#4b5f86"],
    top: ["#5a9dbd", "#43809d"],
    pants: ["#39486e", "#2d3a5a"],
    neck: "#ffffff",
    badge: "#ffffff",
  },
  stallOwner: {
    hair: ["#5a5560", "#8d8794"],
    top: ["#e8672f", "#bf4d1b"],
    pants: ["#4a3b30", "#392d24"],
    coat: "#fff6e6",
  },
  neighbor: {
    hair: ["#b9b4ba", "#dedae0"],
    top: ["#c96f8f", "#a85474"],
    pants: ["#6b5f78", "#574d63"],
  },
} satisfies Record<string, Look>;

export type LookId = keyof typeof LOOKS;
