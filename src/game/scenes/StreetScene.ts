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
  FOOTPRINTS,
  ORIGIN,
  POLES,
  POND,
  ROWS,
  STREET_H,
  STREET_W,
  WALK_AREA,
} from "@/game/art/layout";
import {
  BLOCK_COLORS,
  HERB_COLORS,
  LABEL_SIZE,
  MACHINE_H,
  MACHINE_W,
  PROPS,
  SWATCH_COUNT,
  drawBlock,
  drawDrawerLabels,
  drawHerb,
  drawMachine,
  drawProp,
  drawScreen,
  drawSwatch,
  type Prop,
} from "@/game/art/props";
import { SCREEN } from "@/game/art/buildings";
import { drawStreet, drawWires } from "@/game/art/street";
import { progress } from "@/game/progress";
import { Stage } from "@/game/scenes/Stage";
import { STORIES } from "@/game/scenes/stories";

/** 화면 세로에 거리의 몇 칸이 보일지. 확대 배율은 정수로 맞춘다 */
const VIEW_H = 190;
const WALK_SPEED = 110;
const NPC_SPEED = 46;
/** 이 거리 안에서 비켜 갈 수 있는 장애물이면 저절로 돌아간다 */
const SIDESTEP = 18;
const TALK_RADIUS = 38;
/** 카메라가 주인공보다 위쪽(간판)을 더 보여 주는 정도 */
const LOOK_UP = 27;
const TITLE_CENTER = { x: 690, y: 240 };
const BUS_VIEW = { x: 160, y: 151 };
const BUS_STOP_X = -24;
const BUS_Y = ROWS[0] + 206;
const SPAWN = { x: 104, y: ROWS[0] + 140 };
const BENCH = { x: 590, y: ROWS[0] + 252 };
/** 오락기 여덟 대의 발밑 x. 가운데 문 앞은 비워 둔다 */
const MACHINE_X = [102, 124, 146, 168, 218, 240, 262, 284];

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

export interface WalkOptions {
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
  /** 바로 전 프레임에 부딪힌 장애물 */
  private bumped: Phaser.Geom.Rectangle | null = null;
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

    const { left, top, right, bottom } = WALK_AREA;
    this.physics.world.setBounds(left, top, right - left, bottom - top);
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
    this.bake("wires", STREET_W, 90, drawWires);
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
    for (let i = 0; i < SWATCH_COUNT; i++) {
      this.bake(`swatch-old-${i}`, 18, 32, (ctx) => drawSwatch(ctx, i, false));
      this.bake(`swatch-new-${i}`, 18, 32, (ctx) => drawSwatch(ctx, i, true));
    }
    BLOCK_COLORS.forEach((color, i) =>
      this.bake(`block-${i}`, 16, 13, (ctx) => drawBlock(ctx, color)),
    );
    HERB_COLORS.forEach((color, i) =>
      this.bake(`herb-${i}`, 16, 15, (ctx) => drawHerb(ctx, color)),
    );
    this.bake("drawer-labels", LABEL_SIZE.w, LABEL_SIZE.h, drawDrawerLabels);
    for (const frame of [0, 1, 2] as const)
      this.bake(`screen-${frame}`, SCREEN.w, SCREEN.h, (ctx) => drawScreen(ctx, frame));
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
      // 주인공은 이웃보다 빨리 걸으므로 발걸음도 빠르게 한다
      const steps = id === "player" ? 10.5 : 8;
      make(id, "idle", [0, 0, 1, 1], 2.4);
      make(id, "walk-front", [2, 0, 3, 0], steps);
      make(id, "walk-back", [5, 4, 6, 4], steps);
      make(id, "walk-side", [8, 7, 9, 7], steps);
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

  /** 건물과 연못만 막고, 나머지 잔디밭은 자유롭게 다닌다 */
  private placeBlocks() {
    for (const [place, [x, y, w, h]] of FOOTPRINTS) this.stage(place).wall(x, y, w, h);
    // 둥근 연못은 가로로 얇은 조각을 쌓아 가장자리를 따라 걷게 한다
    const r = POND.r + 5;
    for (let dy = -24; dy < 24; dy += 8) {
      const half = Math.sqrt(Math.max(0, r * r - (dy + 4) ** 2 * 4));
      this.addWall(POND.x - half, POND.y + dy, half * 2, 8);
    }
  }

  private placeProps() {
    const [row1, row2, row3] = ROWS;
    const solid = (prop: Prop, x: number, y: number) => this.placeProp(prop, x, y, true);
    solid(PROPS.busStop, 22, row1 + 128);
    solid(PROPS.bench, 54, row1 + 126);
    for (const [x, y] of POLES) solid(PROPS.pole, x, y);
    solid(PROPS.sign, 396, row1 + 116);
    solid(PROPS.bench, BENCH.x, BENCH.y);
    solid(PROPS.bench, 826, row2 + 124);
    solid(PROPS.bench, 986, row2 + 124);
    solid(PROPS.board, 240, row2 + 114);
    solid(PROPS.table, 472, row2 + 130);
    solid(PROPS.table, 606, row2 + 130);

    for (const [prop, x, y] of [
      [PROPS.potGreen, 346, row1 + 111],
      [PROPS.potYellow, 548, row1 + 112],
      [PROPS.potPink, 846, row1 + 112],
      [PROPS.potWhite, 1084, row1 + 112],
      [PROPS.potYellow, 1118, row1 + 112],
      [PROPS.potPink, 432, row2 + 111],
      [PROPS.potWhite, 620, row2 + 111],
      [PROPS.potGreen, 1084, row2 + 111],
      [PROPS.potWhite, 462, row3 + 112],
      [PROPS.potPink, 680, row3 + 112],
      [PROPS.potGreen, 1002, row3 + 112],
      [PROPS.potYellow, 1030, row3 + 112],
    ] as const)
      this.placeProp(prop, x, y);

    // 나무는 화단과 빈터에 흩어 심는다
    const trees: [number, number][] = [
      [1094, row1 + 90],
      [28, row1 + 280], [112, row1 + 290], [204, row1 + 278], [286, row1 + 288],
      [424, row1 + 280], [520, row1 + 292], [640, row1 + 279], [786, row1 + 290],
      [866, row1 + 279], [968, row1 + 288], [1096, row1 + 280], [1188, row1 + 292], [1252, row1 + 278],
      [178, row2 + 86], [304, row2 + 92], [660, row2 + 50], [836, row2 + 98], [984, row2 + 90],
      [20, row2 + 288], [152, row2 + 280], [268, row2 + 290], [384, row2 + 279], [476, row2 + 290],
      [600, row2 + 280], [690, row2 + 290], [820, row2 + 278], [1024, row2 + 284], [1254, row2 + 290],
      [20, row3 + 90], [134, row3 + 96], [692, row3 + 92],
      [810, row3 + 92], [1016, row3 + 88], [1238, row3 + 92],
      [60, row3 + 288], [170, row3 + 300], [300, row3 + 286], [420, row3 + 302], [540, row3 + 288],
      [664, row3 + 300], [780, row3 + 286], [900, row3 + 302], [1020, row3 + 288], [1140, row3 + 300],
      [1236, row3 + 286],
    ];
    for (const [x, y] of trees) solid(PROPS.tree, x, y);
  }

  private stage(place: keyof typeof ORIGIN) {
    return new Stage(this, ...ORIGIN[place]);
  }

  private placeStories() {
    for (const { id } of WORKS) {
      const story = STORIES[id];
      const stage = this.stage(id);
      const solved = progress.has(id);
      const [x, y] = [stage.x(story.x), stage.y(story.y)];
      this.solveScenes.set(id, story.setup(stage, solved));
      this.spots.push({
        target: { panel: "work", tab: id },
        x,
        y,
        radius: TALK_RADIUS,
        stand: [stage.x(story.stand[0]), stage.y(story.stand[1])],
        mark: this.mark(x, y - 32, solved ? "done" : "todo"),
        talk: () =>
          progress.has(id)
            ? { ...story.after, action: "다시 보기" }
            : { ...story.before, action: "문제 살펴보기" },
      });
    }
  }

  private placeArcade() {
    const stage = this.stage("arcade");
    stage.person("gamer", 193, 132);
    const screens = SIDE_PROJECTS.map((project, i) => {
      const x = MACHINE_X[i];
      const image = stage.picture(`machine-${i}-0`, x, 116);
      stage.wall(x - MACHINE_W / 2, 108, MACHINE_W, 8);
      this.spots.push({
        target: { panel: "side", tab: project.id },
        x: stage.x(x),
        y: stage.y(116),
        radius: 24,
        lift: 6,
        stand: [stage.x(x), stage.y(130)],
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
    const info = (
      target: Target,
      [x, y]: [number, number],
      stand: [number, number],
      talk: Omit<Talk, "target">,
      options: { radius?: number; lift?: number } = {},
    ) =>
      this.spots.push({
        target,
        x,
        y,
        radius: TALK_RADIUS,
        stand,
        mark: this.mark(x, y - 32 - (options.lift ?? 0), "info"),
        talk: () => talk,
        ...options,
      });

    const cafe = this.stage("cafe");
    cafe.person("barista", 520, 120);
    info({ panel: "about" }, [cafe.x(520), cafe.y(120)], [cafe.x(506), cafe.y(144)], {
      speaker: "카페 주인",
      text: "어서 오세요. 이 골목을 만든 사람이 궁금해서 오셨죠?",
      action: "이야기 듣기",
    });

    const stall = this.stage("stall");
    stall.person("stallOwner", 104, 120);
    info(
      { panel: "about", tab: "beyond" },
      [stall.x(104), stall.y(120)],
      [stall.x(92), stall.y(144)],
      {
        speaker: "포장마차 주인",
        text: "그 친구, 개발 말고도 이것저것 해 봤다던데요.",
        action: "더 듣기",
      },
    );

    const board = this.stage("board");
    info(
      { panel: "oss" },
      [board.x(0), board.y(116)],
      [board.x(0), board.y(130)],
      {
        speaker: "게시판",
        text: "오픈소스에 보탠 코드 두 건이 붙어 있어요.",
        action: "읽어 보기",
      },
      { radius: 34, lift: 28 },
    );

    this.person("neighbor", 56, ROWS[0] + 122).setDepth(ROWS[0] + 127);
    if (!reducedMotion()) this.bringToLife();
  }

  /** 오가는 이웃과 차, 연못의 오리 */
  private bringToLife() {
    const stroll = (id: LookId, y: number, from: number, to: number) => {
      const person = this.person(id, from, y);
      const go = () => this.walk(person, [[to, y], [from, y]], { onDone: go });
      go();
    };
    stroll("customerC", ROWS[1] + 246, 120, 960);
    stroll("repA", ROWS[2] + 248, 1180, 320);
    stroll("visitorC", ROWS[0] + 246, 1200, 720);

    const drive = (prop: Prop, y: number, delay: number) => {
      const car = this.placeProp(prop, -80, y);
      this.tweens.add({
        targets: car,
        x: STREET_W + 80,
        delay,
        duration: 11000,
        repeat: -1,
        repeatDelay: 9000,
      });
    };
    drive(PROPS.carYellow, ROWS[1] + 182, 4000);

    [-18, 16].forEach((dx, i) => {
      const duck = this.placeProp(PROPS.duck, POND.x + dx, POND.y + 4 + i * 8);
      this.tweens.add({
        targets: duck,
        x: duck.x + (i ? -26 : 26),
        duration: 5200 + i * 900,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
        onYoyo: () => duck.setFlipX(!i),
        onRepeat: () => duck.setFlipX(!!i),
      });
    });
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
    this.player.body?.setSize(8, 4).setOffset(FOOT_X - 4, FOOT_Y - 4);
    this.physics.add.collider(this.player, this.walls, (_, wall) => {
      const { x, y, width, height } = (wall as Phaser.GameObjects.Zone).getBounds();
      this.bumped = new Phaser.Geom.Rectangle(x, y, width, height);
    });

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
          duration: 6200,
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
    const [sideX, sideY] = this.sidestep(x, y);
    this.player.setVelocity(x * speed + sideX, y * speed + sideY);
    this.facing = Math.abs(x) >= Math.abs(y) ? "side" : y > 0 ? "front" : "back";
    this.player.setFlipX(this.facing === "side" && x < 0);
    this.player.play(`player-walk-${this.facing}`, true);
  }

  /** 작은 장애물에 막히면 비어 있는 가까운 쪽으로 비켜 걷는다 */
  private sidestep(x: number, y: number): [number, number] {
    const wall = this.bumped;
    const body = this.player.body;
    this.bumped = null;
    if (!wall || !body) return [0, 0];
    const horizontal = Math.abs(x) > Math.abs(y);
    const ahead = 4 * Math.sign(horizontal ? x : y);
    const options = horizontal
      ? [wall.top - body.bottom, wall.bottom - body.top]
      : [wall.left - body.right, wall.right - body.left];
    const open = options
      .filter((d) => Math.abs(d) <= SIDESTEP)
      .sort((a, b) => Math.abs(a) - Math.abs(b))
      .find((d) => {
        const shift = d + Math.sign(d);
        const [dx, dy] = horizontal ? [ahead, shift] : [shift, ahead];
        return !this.physics.overlapRect(
          body.x + dx,
          body.y + dy,
          body.width,
          body.height,
          false,
          true,
        ).length;
      });
    if (!open) return [0, 0];
    const push = WALK_SPEED * Math.sign(open);
    return horizontal ? [0, push] : [push, 0];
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
    const stage = this.stage(id);
    const spot = this.spots.find((s) => s.target.tab === id);
    if (spot?.mark) {
      this.tweens.killTweensOf(spot.mark);
      spot.mark.destroy();
      spot.mark = this.mark(stage.x(story.x), stage.y(story.y) - 32, "done");
    }
    stage.spark(story.x, story.y - 36, [0xffcf3f, 0x22a565, 0xffffff], 24);
    this.lookAt(stage.x(story.look[0]), story.look[1]);
    // 카메라가 도착한 뒤에 움직이기 시작한다
    this.time.delayedCall(700, () => this.solveScenes.get(id)?.());
  }

  /** 바뀌는 장면이 화면에 들어오게 카메라만 잠깐 옮겼다가 돌아온다 */
  private lookAt(x: number, lift: number) {
    const camera = this.cameras.main;
    // 따라가기를 끊어야 연출 중에 걸어도 장면이 화면에서 밀리지 않는다
    camera.stopFollow();
    camera.pan(x, this.player.y - LOOK_UP - lift, 700, "Sine.easeInOut", true);
    this.time.delayedCall(700 + 3600, () => {
      // 지금 보이는 자리에서 다시 따라가기 시작해, 주인공이 있는 곳으로 부드럽게 돌아온다
      const offset = camera.followOffset;
      camera.startFollow(this.player, true, 1, 1, this.player.x - camera.midPoint.x, this.player.y - camera.midPoint.y);
      this.tweens.add({
        targets: offset,
        x: 0,
        y: LOOK_UP,
        duration: 700,
        ease: "Sine.easeInOut",
        onComplete: () => camera.setLerp(0.1, 0.1),
      });
    });
  }

  walk(sprite: Sprite, points: [number, number][], options: WalkOptions = {}, step = 0) {
    const id = sprite.texture.key;
    const next = points[step];
    if (!next) {
      if (options.leave)
        this.tweens.add({
          targets: sprite,
          alpha: 0,
          duration: 400,
          onComplete: () => sprite.destroy(),
        });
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
