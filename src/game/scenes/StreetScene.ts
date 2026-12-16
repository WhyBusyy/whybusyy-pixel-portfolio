import Phaser from "phaser";
import { TAGLINE } from "@/data/about";
import type { Target } from "@/data/panels";
import { SIDE_PROJECTS } from "@/data/side";
import { WORKS, isWorkId, type WorkId } from "@/data/works";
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
  LANES,
  LOWER,
  MACHINE_H,
  MACHINE_W,
  PROPS,
  STREET_H,
  STREET_W,
  WALK_BOTTOM,
  WALK_TOP,
  drawMachine,
  drawProp,
  drawStreet,
  drawWires,
  type Prop,
} from "@/game/art/street";
import { progress } from "@/game/progress";
import { STORIES } from "@/game/scenes/stories";

/** 화면 세로에 거리의 몇 칸이 보일지. 확대 배율은 정수로 맞춘다 */
const VIEW_H = 190;
const WALK_SPEED = 84;
const NPC_SPEED = 46;
const TALK_RADIUS = 38;
/** 카메라가 주인공보다 위쪽(간판)을 더 보여 주는 정도 */
const LOOK_UP = 27;
const TITLE_CENTER = { x: 548, y: 200 };
const BUS_VIEW = { x: 172, y: 111 };
const BUS_STOP_X = -24;
const BUS_Y = 206;
const SPAWN = { x: 172, y: 138 };
const BENCH = { x: 418, y: 252 };
/** 오락기 일곱 대의 발밑 x. 가운데 문 앞은 비워 둔다 */
const MACHINE_X = [102, 124, 146, 168, 226, 248, 270];
const MACHINE_Y = LOWER + 116;

/** 문제를 풀었을 때 카메라가 비출 곳 */
const LOOK_AT: Record<WorkId, number> = { matching: 300, cms: 412, editor: 600, qa: 690 };

type Sprite = Phaser.GameObjects.Sprite;
type MarkKind = "todo" | "done" | "info";

interface TalkSpot {
  target: Target;
  x: number;
  y: number;
  radius: number;
  /** 주인공이 순간이동해 설 자리 */
  stand: [number, number];
  /** 말풍선을 더 위로 띄울 높이 */
  lift?: number;
  mark?: Phaser.GameObjects.Container;
  talk: () => Omit<Talk, "target">;
}

interface WalkOptions {
  /** 끝까지 걸은 뒤 사라진다 */
  leave?: boolean;
  onArrive?: (step: number) => void;
  onDone?: () => void;
}

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export class StreetScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private walls!: Phaser.Physics.Arcade.StaticGroup;
  private bus!: Phaser.GameObjects.Image;
  private sitter!: Sprite;
  private keys?: Record<string, Phaser.Input.Keyboard.Key>;
  private joystick: JoystickVec = { x: 0, y: 0 };
  private facing: "front" | "back" | "side" = "front";
  private phase: "title" | "arriving" | "playing" = "title";
  private locked = false;
  /** 내린 뒤 자기소개를 하는 동안. 첫걸음을 떼면 끝난다 */
  private introducing = false;
  private spots: TalkSpot[] = [];
  private near: TalkSpot | null = null;
  private solveScenes = new Map<WorkId, () => void>();

  constructor() {
    super("StreetScene");
  }

  create() {
    this.createTextures();
    this.createAnimations();

    this.add.image(0, 0, "street").setOrigin(0).setDepth(-1);
    this.add.image(0, 0, "wires").setOrigin(0).setDepth(1000);

    this.physics.world.setBounds(4, WALK_TOP, STREET_W - 8, LOWER + WALK_BOTTOM - WALK_TOP);
    this.walls = this.physics.add.staticGroup();
    this.placeBlocks();
    this.placeProps();
    this.placeStories();
    this.placeArcade();
    this.placeOthers();
    this.placePlayer();
    this.bus = this.placeProp(PROPS.bus, -190, BUS_Y);

    this.setupCamera();
    this.setupInput();
    this.listen();
    eventBus.emit("game:ready");
  }

  update() {
    this.movePlayer();
    this.player.setDepth(this.player.y);
    if (this.phase !== "playing") return;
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
    for (let i = 0; i < MACHINE_X.length; i++)
      for (const frame of [0, 1] as const)
        this.bake(`machine-${i}-${frame}`, MACHINE_W, MACHINE_H, (ctx) =>
          drawMachine(ctx, i, frame),
        );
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
    make("player", "sit", [10, 10, 10, 10, 11, 11], 1.6);
  }

  // ─── 배치 ───

  /** block 이 있는 소품은 밑동만큼 길을 막는다 */
  placeProp(prop: Prop, x: number, y: number, solid = false) {
    const image = this.add
      .image(x - prop.foot[0], y - prop.foot[1], prop.key)
      .setOrigin(0)
      .setDepth(y);
    if (solid && prop.block) {
      const [w, h] = prop.block;
      this.addWall(x - w / 2, y - h, w, h);
    }
    return image;
  }

  addWall(x: number, y: number, w: number, h: number) {
    const zone = this.add.zone(x + w / 2, y + h / 2, w, h);
    this.physics.add.existing(zone, true);
    this.walls.add(zone);
    return zone;
  }

  person(id: LookId, x: number, y: number, flip = false) {
    const sprite = this.add
      .sprite(x, y, id, 0)
      .setOrigin(FOOT_X / CHAR_W, FOOT_Y / CHAR_H)
      .setDepth(y)
      .setFlipX(flip);
    // 모두 같은 박자로 숨 쉬지 않게 시작 프레임을 어긋나게 둔다
    sprite.play({ key: `${id}-idle`, startFrame: Math.floor(x) % 4 });
    return sprite;
  }

  /** 위쪽 길과 아래쪽 건물 사이. 골목 두 곳만 지나갈 수 있다 */
  private placeBlocks() {
    let x = 0;
    for (const [laneX, laneW] of [...LANES, [STREET_W, 0]]) {
      this.addWall(x, WALK_BOTTOM, laneX - x, LOWER + WALK_TOP - WALK_BOTTOM);
      x = laneX + laneW;
    }
  }

  private placeProps() {
    const solid = (prop: Prop, x: number, y: number) => this.placeProp(prop, x, y, true);
    solid(PROPS.busStop, 22, 128);
    solid(PROPS.bench, 54, 126);
    solid(PROPS.potPink, 146, 112);
    solid(PROPS.potGreen, 162, 110);
    solid(PROPS.potYellow, 331, 112);
    solid(PROPS.potWhite, 347, 110);
    solid(PROPS.sign, 188, 116);
    solid(PROPS.pole, 150, 146);
    solid(PROPS.bench, BENCH.x, BENCH.y);
    for (const x of [116, 206, 296, 500, 584]) this.placeProp(PROPS.tree, x, 277);
    for (const x of [314, 388]) this.placeProp(PROPS.tree, x, LOWER + 92);
    for (const x of [60, 168, 300, 430, 560, 690]) this.placeProp(PROPS.tree, x, LOWER + 284);
    solid(PROPS.board, 350, LOWER + 114);
    solid(PROPS.potPink, 412, LOWER + 111);
    solid(PROPS.potWhite, 600, LOWER + 111);
    solid(PROPS.table, 452, LOWER + 130);
    solid(PROPS.table, 586, LOWER + 130);
    solid(PROPS.pole, 618, LOWER + 146);
  }

  private placeStories() {
    for (const { id } of WORKS) {
      const story = STORIES[id];
      const solved = progress.has(id);
      this.solveScenes.set(id, story.setup(this, solved));
      this.spots.push({
        target: { panel: "work", tab: id },
        x: story.x,
        y: story.y,
        radius: TALK_RADIUS,
        stand: story.stand,
        mark: this.mark(story.x, story.y - 32, solved ? "done" : "todo"),
        talk: () =>
          progress.has(id)
            ? { ...story.after, action: "다시 보기" }
            : { ...story.before, action: "문제 살펴보기" },
      });
    }
  }

  private placeArcade() {
    const screens = SIDE_PROJECTS.map((project, i) => {
      const x = MACHINE_X[i];
      const image = this.add
        .image(x, MACHINE_Y, `machine-${i}-0`)
        .setOrigin(0.5, 1)
        .setDepth(MACHINE_Y);
      this.addWall(x - MACHINE_W / 2, MACHINE_Y - 8, MACHINE_W, 8);
      this.spots.push({
        target: { panel: "side", tab: project.id },
        x,
        y: MACHINE_Y,
        radius: 24,
        lift: 6,
        stand: [x, MACHINE_Y + 14],
        talk: () => ({ speaker: project.category, text: project.title, action: "살펴보기" }),
      });
      return image;
    });
    let frame = 0;
    this.time.addEvent({
      delay: 520,
      loop: true,
      callback: () => {
        frame = 1 - frame;
        screens.forEach((s, i) => s.setTexture(`machine-${i}-${(frame + i) % 2}`));
      },
    });
  }

  private placeOthers() {
    this.person("neighbor", 56, 122).setDepth(127);
    this.person("gamer", 292, LOWER + 124);
    this.person("barista", 520, LOWER + 120);
    this.spots.push(
      {
        target: { panel: "oss" },
        x: 350,
        y: LOWER + 116,
        radius: 34,
        lift: 28,
        stand: [350, LOWER + 130],
        mark: this.mark(350, LOWER + 60, "info"),
        talk: () => ({
          speaker: "게시판",
          text: "오픈소스에 보탠 코드 두 건이 붙어 있어요.",
          action: "읽어 보기",
        }),
      },
      {
        target: { panel: "about" },
        x: 520,
        y: LOWER + 120,
        radius: TALK_RADIUS,
        stand: [506, LOWER + 144],
        mark: this.mark(520, LOWER + 88, "info"),
        talk: () => ({
          speaker: "카페 주인",
          text: "어서 오세요. 이 골목을 만든 사람이 궁금해서 오셨죠?",
          action: "이야기 듣기",
        }),
      },
    );

    // 아래쪽 길을 오가는 이웃
    const stroller = this.person("customerC", 120, LOWER + 246);
    const stroll = () =>
      this.walk(stroller, [[640, LOWER + 246], [120, LOWER + 246]], { onDone: stroll });
    if (!reducedMotion()) stroll();
  }

  /** 머리 위 표시: 풀 문제(느낌표) · 해결(체크) · 정보(i) */
  private mark(x: number, y: number, kind: MarkKind) {
    const color = { todo: 0xffcf3f, done: 0x22a565, info: 0x2563eb }[kind];
    const g = this.add.graphics();
    g.fillStyle(0x1f1b2e).fillRect(-6, -14, 13, 13).fillRect(-1, -1, 3, 2);
    g.fillStyle(color).fillRect(-5, -13, 11, 11);
    if (kind === "done") {
      g.fillStyle(0xffffff);
      for (const [cx, cy] of [[-3, -8], [-2, -7], [-1, -6], [0, -8], [1, -10], [2, -11]])
        g.fillRect(cx, cy, 2, 2);
    } else {
      const [head, body] = kind === "todo" ? [[-11, 5], [-5, 2]] : [[-12, 2], [-9, 6]];
      g.fillStyle(kind === "todo" ? 0x1f1b2e : 0xffffff);
      g.fillRect(-1, head[0], 3, head[1]).fillRect(-1, body[0], 3, body[1]);
    }
    const mark = this.add.container(x, y, [g]).setDepth(900);
    if (kind === "todo" && !reducedMotion())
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

  private placePlayer() {
    this.player = this.physics.add
      .sprite(SPAWN.x, SPAWN.y, "player", 0)
      .setOrigin(FOOT_X / CHAR_W, FOOT_Y / CHAR_H)
      .setCollideWorldBounds(true)
      .setVisible(false);
    // 발 부분만 부딪힌다
    this.player.body?.setSize(10, 4).setOffset(FOOT_X - 5, FOOT_Y - 4);
    this.physics.add.collider(this.player, this.walls);

    // 첫 화면에서는 벤치에 앉아 커피를 마신다
    this.sitter = this.add
      .sprite(BENCH.x, BENCH.y + 2, "player", 10)
      .setOrigin(FOOT_X / CHAR_W, FOOT_Y / CHAR_H)
      .setDepth(BENCH.y + 2)
      .play("player-sit");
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
      if (this.phase === "title") camera.centerOn(TITLE_CENTER.x, TITLE_CENTER.y);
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
      eventBus.on("work:solve", (id) => this.solve(id)),
      eventBus.on("player:warp", (target) => this.warpTo(target)),
      eventBus.on("input:joystick", (vec) => {
        this.joystick = vec;
      }),
      eventBus.on("input:action", () => this.act()),
    ];
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => offs.forEach((off) => off()));
  }

  // ─── 진행 ───

  /** 버스가 도착하고, 주인공이 내려 자기소개를 한다 */
  private start() {
    if (this.phase !== "title") return;
    this.phase = "arriving";
    const camera = this.cameras.main;
    if (reducedMotion()) {
      this.bus.setVisible(false);
      this.arrive();
      return;
    }
    camera.pan(BUS_VIEW.x, BUS_VIEW.y, 1000, "Sine.easeInOut");
    this.tweens.chain({
      targets: this.bus,
      tweens: [
        { x: BUS_STOP_X, delay: 500, duration: 1500, ease: "Cubic.easeOut" },
        {
          x: STREET_W + 40,
          delay: 900,
          duration: 4600,
          ease: "Cubic.easeIn",
          onStart: () => this.arrive(),
        },
      ],
      onComplete: () => this.bus.setVisible(false),
    });
  }

  private arrive() {
    this.phase = "playing";
    this.sitter.destroy();
    this.player.setVisible(true);
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1, 0, LOOK_UP);
    this.introducing = true;
    eventBus.emit("talk:show", { speaker: "유병규", text: `안녕하세요, 유병규입니다. ${TAGLINE}` });
  }

  private movePlayer() {
    let x = 0;
    let y = 0;
    if (this.phase === "playing" && !this.locked) {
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
    if (this.introducing) this.hideTalk();
    const speed = length > 1 ? WALK_SPEED / length : WALK_SPEED;
    this.player.setVelocity(x * speed, y * speed);
    this.facing = Math.abs(x) >= Math.abs(y) ? "side" : y > 0 ? "front" : "back";
    this.player.setFlipX(this.facing === "side" && x < 0);
    this.player.play(`player-walk-${this.facing}`, true);
  }

  private updateTalk() {
    if (this.locked) return;
    const { x, y } = this.player;
    if (this.introducing) {
      this.moveTalk(x, y);
      return;
    }
    let near: TalkSpot | null = null;
    let nearest = Infinity;
    for (const spot of this.spots) {
      const distance = Phaser.Math.Distance.Between(x, y, spot.x, spot.y);
      if (distance < spot.radius && distance < nearest) {
        near = spot;
        nearest = distance;
      }
    }
    if (near !== this.near) {
      this.near?.mark?.setVisible(true);
      this.near = near;
      // 말풍선이 뜨는 동안에는 머리 위 표시를 치운다
      near?.mark?.setVisible(false);
      if (near) eventBus.emit("talk:show", { ...near.talk(), target: near.target });
      else eventBus.emit("talk:hide");
    }
    if (near) this.moveTalk(near.x, near.y - (near.lift ?? 0));
  }

  private moveTalk(x: number, y: number) {
    const { worldView, zoom } = this.cameras.main;
    eventBus.emit("talk:move", (x - worldView.x) * zoom, (y - 29 - worldView.y) * zoom);
  }

  private hideTalk() {
    this.near?.mark?.setVisible(true);
    this.near = null;
    if (this.introducing) {
      this.introducing = false;
      eventBus.emit("player:first-step");
    }
    eventBus.emit("talk:hide");
  }

  private act() {
    if (this.phase !== "playing" || this.locked || !this.near) return;
    eventBus.emit("panel:open", this.near.target);
  }

  /** 빛줄기가 되어 그 장소로 날아간 뒤 정보 창을 연다 */
  private warpTo(target: Target) {
    if (this.phase !== "playing" || this.locked) return;
    const here = this.spots.filter((s) => s.target.panel === target.panel);
    const spot = here.find((s) => s.target.tab === target.tab) ?? here[0];
    if (!spot) {
      eventBus.emit("panel:open", target);
      return;
    }
    const [x, y] = spot.stand;
    const arrive = () => {
      this.locked = false;
      this.player.setVisible(true);
      this.player.body?.reset(x, y);
      this.facing = "back";
      eventBus.emit("panel:open", target);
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
      duration: Math.min(1100, 250 + distance * 2.2),
      ease: "Sine.easeInOut",
      onUpdate: () => {
        this.player.body?.reset(comet.x, comet.y);
        this.spark(comet.x, comet.y - 14, [0xffffff, 0x8ed7ff, 0x2563eb], 4);
      },
      onComplete: arrive,
    });
  }

  spark(x: number, y: number, colors: number[], count: number) {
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

  // ─── 문제를 풀면 동네가 바뀐다 ───

  private solve(id: WorkId) {
    if (!isWorkId(id) || progress.has(id)) return;
    progress.solve(id);
    // 바뀐 대사로 다시 말을 걸게 한다
    this.hideTalk();
    const story = STORIES[id];
    const spot = this.spots.find((s) => s.target.tab === id);
    if (spot?.mark) {
      this.tweens.killTweensOf(spot.mark);
      spot.mark.destroy();
      spot.mark = this.mark(story.x, story.y - 32, "done");
    }
    this.spark(story.x, story.y - 36, [0xffcf3f, 0x22a565, 0xffffff], 24);
    this.lookAt(LOOK_AT[id]);
    // 카메라가 도착한 뒤에 움직이기 시작한다
    this.time.delayedCall(700, () => this.solveScenes.get(id)?.());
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

  walk(sprite: Sprite, points: [number, number][], options: WalkOptions = {}, step = 0) {
    const id = sprite.texture.key;
    const next = points[step];
    if (!next) {
      if (options.leave) sprite.destroy();
      else sprite.setFlipX(false).play(`${id}-idle`);
      options.onDone?.();
      return;
    }
    const arrive = () => {
      options.onArrive?.(step);
      this.walk(sprite, points, options, step + 1);
    };
    const [x, y] = next;
    if (reducedMotion()) {
      sprite.setPosition(x, y).setDepth(y);
      arrive();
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
      onComplete: arrive,
    });
  }
}
