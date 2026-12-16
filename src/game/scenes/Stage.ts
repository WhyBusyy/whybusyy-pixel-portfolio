import type Phaser from "phaser";
import type { LookId } from "@/game/art/characters";
import type { Prop } from "@/game/art/props";
import type { StreetScene, WalkOptions } from "@/game/scenes/StreetScene";

/** 장소 하나의 무대. 이야기는 건물 원점을 기준으로 한 좌표만 쓰고, 동네 안 위치는 여기서 더한다 */
export class Stage {
  constructor(
    readonly scene: StreetScene,
    private readonly ox: number,
    private readonly oy: number,
  ) {}

  x = (x: number) => x + this.ox;
  y = (y: number) => y + this.oy;

  person(id: LookId, x: number, y: number, flip = false) {
    return this.scene.person(id, this.x(x), this.y(y), flip);
  }

  prop(prop: Prop, x: number, y: number, solid = false) {
    return this.scene.placeProp(prop, this.x(x), this.y(y), solid);
  }

  /** 발밑이 (x, y) 인 그림 */
  picture(key: string, x: number, y: number) {
    return this.scene.add.image(this.x(x), this.y(y), key).setOrigin(0.5, 1).setDepth(this.y(y));
  }

  wall(x: number, y: number, w: number, h: number) {
    return this.scene.addWall(this.x(x), this.y(y), w, h);
  }

  walk(sprite: Phaser.GameObjects.Sprite, points: [number, number][], options?: WalkOptions) {
    this.scene.walk(
      sprite,
      points.map(([x, y]): [number, number] => [this.x(x), this.y(y)]),
      options,
    );
  }

  spark(x: number, y: number, colors: number[], count: number) {
    this.scene.spark(this.x(x), this.y(y), colors, count);
  }

  later(ms: number, run: () => void) {
    this.scene.time.delayedCall(ms, run);
  }

  tween(config: Phaser.Types.Tweens.TweenBuilderConfig) {
    return this.scene.tweens.add(config);
  }
}
