/** 픽셀 한 칸 단위로만 그리는 붓. 좌표와 크기는 모두 정수로 맞춘다. */
export const INK = "#1f1b2e";

/** 간판 글꼴. 번지지 않는 크기가 글꼴마다 정해져 있다. 글자를 새로 쓰면 public/fonts 파일에도 추가해야 한다 */
export const SIGN_FONTS = {
  large: '12px "Galmuri11 Bold"',
  medium: '10px "Galmuri9"',
  small: '8px "Galmuri7"',
};
type SignSize = keyof typeof SIGN_FONTS;

export class Brush {
  private seed: number;

  constructor(
    readonly ctx: CanvasRenderingContext2D,
    seed = 11,
  ) {
    this.seed = seed;
  }

  /** 같은 seed 면 항상 같은 무늬가 나오는 난수 (0~1) */
  rnd() {
    this.seed = (this.seed * 16807) % 2147483647;
    return this.seed / 2147483647;
  }

  rect(x: number, y: number, w: number, h: number, color: string) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x | 0, y | 0, w | 0, h | 0);
  }

  disc(cx: number, cy: number, r: number, color: string, squash = 1) {
    this.ctx.fillStyle = color;
    for (let y = -r; y <= r; y++) {
      const w = Math.round(Math.sqrt(Math.max(0, (r + 0.4) ** 2 - y * y)));
      this.ctx.fillRect(cx - w, Math.round(cy + y * squash), w * 2, 1);
    }
  }

  shadow(cx: number, cy: number, r: number) {
    this.ctx.globalAlpha = 0.28;
    this.disc(cx, cy, r, "#12101f", 0.3);
    this.ctx.globalAlpha = 1;
  }

  textWidth(s: string, size: SignSize) {
    this.ctx.font = SIGN_FONTS[size];
    return Math.ceil(this.ctx.measureText(s).width);
  }

  /** 번짐 없는 픽셀 글자 */
  text(
    s: string,
    x: number,
    y: number,
    color: string,
    { size = "medium", center = true }: { size?: SignSize; center?: boolean } = {},
  ) {
    const w = this.textWidth(s, size);
    const tmp = document.createElement("canvas");
    tmp.width = w + 4;
    tmp.height = 20;
    const t = tmp.getContext("2d");
    if (!t) return;
    t.font = SIGN_FONTS[size];
    t.textBaseline = "top";
    t.fillText(s, 2, 4);
    const { data } = t.getImageData(0, 0, tmp.width, tmp.height);
    const ox = (center ? x - Math.round(w / 2) : x) - 2;
    this.ctx.fillStyle = color;
    for (let j = 0; j < tmp.height; j++)
      for (let i = 0; i < tmp.width; i++)
        if (data[(j * tmp.width + i) * 4 + 3] > 110)
          this.ctx.fillRect(ox + i, y + j - 4, 1, 1);
  }
}
