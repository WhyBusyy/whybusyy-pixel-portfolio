import Phaser from "phaser";
import { eventBus, type JoystickVec, type Talk } from "@/game/EventBus";
import {
  CHAR_FRAMES,
  CHAR_H,
  CHAR_W,
  FOOT_X,
  FOOT_Y,
  LOOKS,
  drawCharacterSheet,
  type LookId,
} from "@/game/art/characters";
import {
  FENCE_X,
  PROPS,
  STREET_H,
  STREET_W,
  WALK_BOTTOM,
  WALK_TOP,
  drawProp,
  drawStreet,
  drawWires,
  type Prop,
} from "@/game/art/street";
import type { WorkId } from "@/data/works";
import { progress } from "@/game/progress";

/** 화면 세로에 거리의 몇 칸이 보일지. 확대 배율은 정수로 맞춘다 */
const VIEW_H = 190;
const WALK_SPEED = 78;
const NPC_SPEED = 46;
const TALK_RADIUS = 38;
/** 카메라가 주인공보다 위쪽(간판)을 더 보여 주는 정도 */
const LOOK_UP = 27;
const TITLE_CENTER = { x: 160, y: 109 };
const BUS_STOP_X = -24;
const BUS_Y = 206;
const SPAWN = { x: 172, y: 138 };

type Sprite = Phaser.GameObjects.Sprite;

interface TalkSpot {
  workId: WorkId;
  x: number;
  y: number;
  /** 주인공이 순간이동해 설 자리 */
  stand: { x: number; y: number };
  mark: Phaser.GameObjects.Container;
  talk: () => Omit<Talk, "workId">;
}

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export class StreetScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private bus!: Phaser.GameObjects.Image;
  private keys?: Record<string, Phaser.Input.Keyboard.Key>;
  private joystick: JoystickVec = { x: 0, y: 0 };
  private facing: "front" | "back" | "side" = "front";
  private playing = false;
  private locked = false;
  private spots: TalkSpot[] = [];
  private near: TalkSpot | null = null;
  private customers: Sprite[] = [];
  private printer!: Sprite;

  constructor() {
    super("StreetScene");
  }

  create() {
    this.createTextures();
    this.createAnimations();

    this.add.image(0, 0, "street").setOrigin(0).setDepth(-1);
    this.add.image(0, 0, "wires").setOrigin(0).setDepth(1000);

    this.physics.world.setBounds(4, WALK_TOP, STREET_W, WALK_BOTTOM - WALK_TOP);
    const walls = this.physics.add.staticGroup();
    this.placeProps(walls);
    this.placePeople();
    this.placePlayer(walls);
    this.bus = this.placeProp(PROPS.bus, reducedMotion() ? BUS_STOP_X : -190, BUS_Y);

    this.setupCamera();
    this.setupInput();
    this.listen();

    this.tweens.add({
      targets: this.bus,
      x: BUS_STOP_X,
      duration: reducedMotion() ? 0 : 1800,
      ease: "Cubic.easeOut",
    });
    eventBus.emit("game:ready");
  }

  update() {
    this.movePlayer();
    this.player.setDepth(this.player.y);
    if (!this.playing) return;
    this.updateTalk();
    eventBus.emit("player:move", this.player.x / STREET_W, this.player.y / STREET_H);
  }

  // ─── 그림 준비 ───

  private bake(
    key: string,
    w: number,
    h: number,
    draw: (ctx: CanvasRenderingContext2D) => void,
  ) {
    if (this.textures.exists(key)) return;
    const texture = this.textures.createCanvas(key, w, h);
    if (!texture) throw new Error(`텍스처 생성 실패: ${key}`);
    draw(texture.getContext());
    texture.refresh();
  }

  private createTextures() {
    this.bake("street", STREET_W, STREET_H, drawStreet);
    this.bake("wires", STREET_W, 40, drawWires);
    for (const prop of Object.values(PROPS) as Prop[])
      this.bake(prop.key, prop.w, prop.h, (ctx) => drawProp(ctx, prop));
    for (const id of Object.keys(LOOKS) as LookId[]) {
      this.bake(id, CHAR_W * CHAR_FRAMES, CHAR_H, (ctx) =>
        drawCharacterSheet(ctx, LOOKS[id]),
      );
      const texture = this.textures.get(id);
      for (let i = 0; i < CHAR_FRAMES; i++)
        if (!texture.has(String(i)))
          texture.add(i, 0, i * CHAR_W, 0, CHAR_W, CHAR_H);
    }
  }

  private createAnimations() {
    const make = (id: LookId, name: string, frames: number[], frameRate: number) => {
      const key = `${id}-${name}`;
      if (this.anims.exists(key)) return;
      this.anims.create({
        key,
        frames: frames.map((frame) => ({ key: id, frame })),
        frameRate,
        repeat: -1,
      });
    };
    for (const id of Object.keys(LOOKS) as LookId[]) {
      make(id, "idle", [0, 0, 1, 1], 2.4);
      make(id, "walk-front", [2, 0, 3, 0], 8);
      make(id, "walk-back", [5, 4, 6, 4], 8);
      make(id, "walk-side", [8, 7, 9, 7], 8);
    }
  }

  // ─── 배치 ───

  private placeProp(
    prop: Prop,
    x: number,
    y: number,
    walls?: Phaser.Physics.Arcade.StaticGroup,
  ) {
    const image = this.add
      .image(x - prop.foot[0], y - prop.foot[1], prop.key)
      .setOrigin(0)
      .setDepth(y);
    if (walls && prop.block) {
      const [w, h] = prop.block;
      this.addWall(walls, x - w / 2, y - h, w, h);
    }
    return image;
  }

  private addWall(
    walls: Phaser.Physics.Arcade.StaticGroup,
    x: number,
    y: number,
    w: number,
    h: number,
  ) {
    const zone = this.add.zone(x + w / 2, y + h / 2, w, h);
    this.physics.add.existing(zone, true);
    walls.add(zone);
  }

  private placeProps(walls: Phaser.Physics.Arcade.StaticGroup) {
    this.placeProp(PROPS.busStop, 22, 128, walls);
    this.placeProp(PROPS.bench, 54, 126, walls);
    this.placeProp(PROPS.potPink, 146, 112, walls);
    this.placeProp(PROPS.potGreen, 162, 110, walls);
    this.placeProp(PROPS.potYellow, 331, 112, walls);
    this.placeProp(PROPS.potWhite, 347, 110, walls);
    this.placeProp(PROPS.sign, 188, 116, walls);
    this.placeProp(PROPS.pole, 150, 146, walls);
    for (const x of [36, 128, 214, 402, 486]) this.placeProp(PROPS.tree, x, 284);
    for (const y of [152, 210, 268]) this.placeProp(PROPS.fence, FENCE_X, y);
    this.addWall(walls, FENCE_X, WALK_TOP, STREET_W - FENCE_X, WALK_BOTTOM - WALK_TOP);
  }

  private person(id: LookId, x: number, y: number, flip = false) {
    const sprite = this.add
      .sprite(x, y, id, 0)
      .setOrigin(FOOT_X / CHAR_W, FOOT_Y / CHAR_H)
      .setDepth(y)
      .setFlipX(flip);
    // 모두 같은 박자로 숨 쉬지 않게 시작 프레임을 어긋나게 둔다
    sprite.play({ key: `${id}-idle`, startFrame: Math.floor(x) % 4 });
    return sprite;
  }

  private placePeople() {
    this.person("pharmacist", 220, 120);
    this.person("neighbor", 56, 122).setDepth(127);
    const solved = progress.has("matching");
    this.printer = this.person("printer", solved ? 462 : 332, solved ? 120 : 125, !solved);
    if (solved) {
      this.person("customerA", 262, 132);
      this.person("repA", 280, 132);
      this.person("customerB", 372, 138);
      this.person("repB", 390, 138);
    } else {
      const queue: [LookId, number, number][] = [
        ["customerA", 252, 123],
        ["customerB", 272, 125],
        ["customerC", 292, 123],
        ["customerD", 312, 125],
      ];
      this.customers = queue.map(([id, x, y]) => this.person(id, x, y, true));
    }

    this.spots = [
      {
        workId: "matching",
        x: 220,
        y: 120,
        stand: { x: 206, y: 144 },
        mark: this.mark(220, 88, solved),
        talk: () =>
          progress.has("matching")
            ? {
                speaker: "약사",
                text: "이제 신청의 90% 이상은 담당자가 자동으로 정해져요.",
                action: "다시 보기",
              }
            : {
                speaker: "약사",
                text: "거래를 신청했는데, 담당자가 안 정해져서 승인을 못 받고 있어요.",
                action: "문제 살펴보기",
              },
      },
      {
        workId: "cms",
        x: 480,
        y: 108,
        stand: { x: 480, y: 136 },
        mark: this.mark(480, 74, false),
        talk: () => ({
          speaker: "콘텐츠 인쇄소",
          text: "아직 공사 중이에요. 어떤 일이 있었는지는 글로 먼저 볼 수 있어요.",
          action: "글로 먼저 보기",
        }),
      },
    ];
  }

  /** 머리 위 표시: 노란 느낌표(풀 문제) 또는 초록 체크(해결) */
  private mark(x: number, y: number, done: boolean) {
    const g = this.add.graphics();
    g.fillStyle(0x1f1b2e).fillRect(-6, -14, 13, 13).fillRect(-1, -1, 3, 2);
    g.fillStyle(done ? 0x22a565 : 0xffcf3f).fillRect(-5, -13, 11, 11);
    if (done) {
      g.fillStyle(0xffffff);
      for (const [cx, cy] of [[-3, -8], [-2, -7], [-1, -6], [0, -8], [1, -10], [2, -11]])
        g.fillRect(cx, cy, 2, 2);
    } else {
      g.fillStyle(0x1f1b2e).fillRect(-1, -11, 3, 5).fillRect(-1, -5, 3, 2);
    }
    const mark = this.add.container(x, y, [g]).setDepth(900);
    if (!done && !reducedMotion())
      this.tweens.add({
        targets: mark,
        y: y - 3,
        duration: 450,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
    return mark;
  }

  private placePlayer(walls: Phaser.Physics.Arcade.StaticGroup) {
    this.player = this.physics.add
      .sprite(SPAWN.x, SPAWN.y, "player", 0)
      .setOrigin(FOOT_X / CHAR_W, FOOT_Y / CHAR_H)
      .setCollideWorldBounds(true)
      .setVisible(false);
    // 발 부분만 부딪힌다
    this.player.body?.setSize(10, 4).setOffset(FOOT_X - 5, FOOT_Y - 4);
    this.physics.add.collider(this.player, walls);
  }

  // ─── 카메라 · 입력 ───

  private setupCamera() {
    const camera = this.cameras.main;
    camera.setBounds(0, 0, STREET_W, STREET_H).setRoundPixels(true);
    const fit = () => {
      const { width, height } = this.scale;
      // 거리 그림이 화면을 빈틈없이 채우는 배율보다 작아지지 않게 한다
      const cover = Math.ceil(Math.max(width / STREET_W, height / STREET_H));
      camera.setZoom(Math.max(cover, Math.round(height / VIEW_H), 2));
      if (!this.playing) camera.centerOn(TITLE_CENTER.x, TITLE_CENTER.y);
    };
    fit();
    this.scale.on(Phaser.Scale.Events.RESIZE, fit);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
      this.scale.off(Phaser.Scale.Events.RESIZE, fit),
    );
  }

  private setupInput() {
    const { KeyCodes } = Phaser.Input.Keyboard;
    // 화면 위 버튼도 같은 키를 쓰므로 게임이 키 입력을 가로채지 않게 한다
    this.keys = this.input.keyboard?.addKeys(
      {
        up: KeyCodes.UP,
        down: KeyCodes.DOWN,
        left: KeyCodes.LEFT,
        right: KeyCodes.RIGHT,
        w: KeyCodes.W,
        a: KeyCodes.A,
        s: KeyCodes.S,
        d: KeyCodes.D,
      },
      false,
    ) as Record<string, Phaser.Input.Keyboard.Key> | undefined;
    this.input.keyboard?.on("keydown-SPACE", () => {
      if (document.activeElement?.closest("button, a")) return;
      this.act();
    });
  }

  private listen() {
    const offs = [
      eventBus.on("game:start", () => this.start()),
      eventBus.on("panel:change", (open) => {
        this.locked = open;
        if (open) this.hideTalk();
      }),
      eventBus.on("work:solve", (id) => {
        if (id === "matching") this.solveMatching();
      }),
      eventBus.on("player:warp", (id) => this.warpTo(id)),
      eventBus.on("input:joystick", (vec) => {
        this.joystick = vec;
      }),
      eventBus.on("input:action", () => this.act()),
    ];
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => offs.forEach((off) => off()));
  }

  // ─── 진행 ───

  private start() {
    if (this.playing) return;
    this.playing = true;
    this.tweens.killTweensOf(this.bus);
    this.bus.x = BUS_STOP_X;
    this.player.setVisible(true);
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1, 0, LOOK_UP);
    this.tweens.add({
      targets: this.bus,
      x: STREET_W + 40,
      delay: 500,
      duration: reducedMotion() ? 0 : 4200,
      ease: "Cubic.easeIn",
      onComplete: () => this.bus.setVisible(false),
    });
  }

  private movePlayer() {
    let x = 0;
    let y = 0;
    if (this.playing && !this.locked) {
      const down = (...names: string[]) => Number(names.some((n) => this.keys?.[n].isDown));
      x = down("right", "d") - down("left", "a");
      y = down("down", "s") - down("up", "w");
      if (!x && !y) ({ x, y } = this.joystick);
    }
    const length = Math.hypot(x, y);
    if (length < 0.15) {
      this.player.setVelocity(0);
      if (this.facing === "front") this.player.play("player-idle", true);
      else this.player.stop().setFrame(this.facing === "back" ? 4 : 7);
      return;
    }
    const speed = length > 1 ? WALK_SPEED / length : WALK_SPEED;
    this.player.setVelocity(x * speed, y * speed);
    this.facing = Math.abs(x) >= Math.abs(y) ? "side" : y > 0 ? "front" : "back";
    this.player.setFlipX(this.facing === "side" && x < 0);
    this.player.play(`player-walk-${this.facing}`, true);
  }

  private updateTalk() {
    if (this.locked) return;
    const { x, y } = this.player;
    const near =
      this.spots.find(
        (s) => Phaser.Math.Distance.Between(x, y, s.x, s.y) < TALK_RADIUS,
      ) ?? null;
    if (near !== this.near) {
      this.near?.mark.setVisible(true);
      this.near = near;
      // 말풍선이 뜨는 동안에는 머리 위 표시를 치운다
      near?.mark.setVisible(false);
      if (near) eventBus.emit("talk:show", { workId: near.workId, ...near.talk() });
      else eventBus.emit("talk:hide");
    }
    if (near) {
      const { worldView, zoom } = this.cameras.main;
      eventBus.emit(
        "talk:move",
        (near.x - worldView.x) * zoom,
        (near.y - 29 - worldView.y) * zoom,
      );
    }
  }

  private hideTalk() {
    this.near?.mark.setVisible(true);
    this.near = null;
    eventBus.emit("talk:hide");
  }

  private act() {
    if (!this.playing || this.locked || !this.near) return;
    eventBus.emit("panel:open", this.near.workId);
  }

  /** 빛줄기가 되어 그 장소로 날아간 뒤 정보 창을 연다 */
  private warpTo(id: WorkId) {
    if (!this.playing || this.locked) return;
    const spot = this.spots.find((s) => s.workId === id);
    if (!spot) {
      eventBus.emit("panel:open", id);
      return;
    }
    const { x, y } = spot.stand;
    const arrive = () => {
      this.locked = false;
      this.player.setVisible(true);
      this.player.body?.reset(x, y);
      this.facing = "back";
      eventBus.emit("panel:open", id);
    };
    const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, x, y);
    if (distance < 12 || reducedMotion()) {
      arrive();
      return;
    }

    this.locked = true;
    this.hideTalk();
    this.player.setVisible(false);
    const comet = { x: this.player.x, y: this.player.y };
    this.tweens.add({
      targets: comet,
      x,
      y,
      duration: Math.min(900, 250 + distance * 2.4),
      ease: "Sine.easeInOut",
      onUpdate: () => {
        this.player.body?.reset(comet.x, comet.y);
        this.spark(comet.x, comet.y - 14, [0xffffff, 0x8ed7ff, 0x2563eb], 4);
      },
      onComplete: arrive,
    });
  }

  private spark(x: number, y: number, colors: number[], count: number) {
    for (let i = 0; i < count; i++) {
      const size = Phaser.Math.Between(1, 4);
      const dot = this.add
        .rectangle(
          Math.round(x + Phaser.Math.Between(-5, 5)),
          Math.round(y + Phaser.Math.Between(-7, 7)),
          size,
          size,
          Phaser.Utils.Array.GetRandom(colors),
        )
        .setDepth(950);
      this.tweens.add({
        targets: dot,
        alpha: 0,
        y: dot.y - Phaser.Math.Between(2, 12),
        duration: Phaser.Math.Between(250, 600),
        onComplete: () => dot.destroy(),
      });
    }
  }

  // ─── 약국: 줄이 사라지고 담당자와 짝이 맞는다 ───

  private solveMatching() {
    if (progress.has("matching")) return;
    progress.solve("matching");
    const spot = this.spots.find((s) => s.workId === "matching");
    if (spot) {
      this.tweens.killTweensOf(spot.mark);
      spot.mark.destroy();
      spot.mark = this.mark(220, 88, true);
      this.spark(220, 84, [0xffcf3f, 0x22a565, 0xffffff], 24);
    }
    this.lookAt(300);
    this.time.delayedCall(700, () => this.clearQueue());
  }

  private clearQueue() {
    const [a, b, c, d] = this.customers;
    this.walk(a, [[262, 132]]);
    this.walk(b, [[b.x, 138], [372, 138]]);
    // 나머지 손님은 볼일을 마치고 길을 건너 떠난다
    this.walk(c, [[c.x, 244], [-20, 244]], true);
    this.walk(d, [[d.x, 250], [-20, 250]], true);
    this.walk(this.printer, [[this.printer.x, 130], [462, 130], [462, 120]]);
    // 담당자들은 약국과 인쇄소 사이 골목에서 나온다
    this.walk(this.person("repA", 336, 108), [[336, 132], [280, 132]]);
    this.time.delayedCall(900, () =>
      this.walk(this.person("repB", 336, 108), [[336, 138], [390, 138]]),
    );
  }

  /** 바뀌는 장면이 화면에 들어오게 카메라만 잠깐 옮겼다가 돌아온다 */
  private lookAt(x: number) {
    this.tweens.add({
      targets: this.cameras.main.followOffset,
      x: this.player.x - x,
      duration: 700,
      hold: 3600,
      yoyo: true,
      ease: "Sine.easeInOut",
    });
  }

  private walk(sprite: Sprite, points: [number, number][], leave = false) {
    const id = sprite.texture.key;
    const [next, ...rest] = points;
    if (!next) {
      if (leave) sprite.destroy();
      else sprite.setFlipX(false).play(`${id}-idle`);
      return;
    }
    const [x, y] = next;
    if (reducedMotion()) {
      sprite.setPosition(x, y).setDepth(y);
      this.walk(sprite, rest, leave);
      return;
    }
    const dx = x - sprite.x;
    const dy = y - sprite.y;
    const side = Math.abs(dx) >= Math.abs(dy);
    sprite
      .setFlipX(side && dx < 0)
      .play(`${id}-walk-${side ? "side" : dy > 0 ? "front" : "back"}`, true);
    this.tweens.add({
      targets: sprite,
      x,
      y,
      duration: (Math.hypot(dx, dy) / NPC_SPEED) * 1000,
      onUpdate: () => sprite.setDepth(sprite.y),
      onComplete: () => this.walk(sprite, rest, leave),
    });
  }
}
