import type { WorkId } from "@/data/works";
import { DRAWERS, POSTERS, SCREEN } from "@/game/art/buildings";
import type { LookId } from "@/game/art/characters";
import { BLOCK_COLORS, HERB_COLORS, PROPS, SWATCH_COUNT } from "@/game/art/props";
import type { Talk } from "@/game/EventBus";
import type { Stage } from "@/game/scenes/Stage";

type Line = Pick<Talk, "speaker" | "text">;

export interface Story {
  /** 말을 거는 사람 위치 */
  x: number;
  y: number;
  /** 순간이동해 설 자리 */
  stand: [number, number];
  /** 바뀌는 장면을 비출 때 카메라 가운데 x 와, 위로 더 올릴 높이 */
  look: [number, number];
  before: Line;
  after: Line;
  /** 장소를 꾸미고, 문제를 풀었을 때 재생할 장면을 돌려준다 */
  setup: (stage: Stage, solved: boolean) => () => void;
}

const GREEN = [0x3ddc84, 0x22a565, 0xffffff];
const DUST = [0xe9b57c, 0xd08f55, 0xfff0d2];
const GOLD = [0xffcf3f, 0x8ed7ff, 0xffffff];
const done = () => {};

/** 약국: 줄이 흩어지고 손님마다 담당자가 온다 */
const matching: Story = {
  x: 220,
  y: 120,
  stand: [206, 144],
  look: [300, 0],
  before: {
    speaker: "약사",
    text: "거래를 신청했는데, 담당자가 안 정해져서 승인을 못 받고 있어요.",
  },
  after: { speaker: "약사", text: "이제 신청의 90% 이상은 담당자가 자동으로 정해져요." },
  setup(stage, solved) {
    stage.person("pharmacist", 220, 120);
    if (solved) {
      stage.person("customerA", 262, 132);
      stage.person("repA", 280, 132);
      stage.person("customerB", 310, 138);
      stage.person("repB", 328, 138);
      return done;
    }
    const queue: [LookId, number, number][] = [
      ["customerA", 252, 123],
      ["customerB", 272, 125],
      ["customerC", 292, 123],
      ["customerD", 312, 125],
      ["customerE", 332, 123],
    ];
    const [a, b, c, d, e] = queue.map(([id, x, y]) => stage.person(id, x, y, true));
    return () => {
      stage.walk(a, [[262, 132]]);
      stage.walk(b, [[272, 138], [310, 138]]);
      // 나머지 손님은 볼일을 마치고 길을 건너 떠난다
      stage.walk(c, [[292, 244], [140, 244]], { leave: true });
      stage.walk(d, [[312, 250], [160, 250]], { leave: true });
      stage.walk(e, [[332, 240], [480, 240]], { leave: true });
      // 담당자들은 약국과 극장 사이 골목에서 나온다
      stage.walk(stage.person("repA", 336, 108), [[336, 132], [280, 132]]);
      stage.later(900, () =>
        stage.walk(stage.person("repB", 336, 108), [[336, 138], [328, 138]]),
      );
    };
  },
};

/** 인쇄소: 운영팀이 낡은 벽보를 직접 새것으로 바꾼다 */
const cms: Story = {
  x: 446,
  y: 120,
  stand: [436, 146],
  look: [412, 0],
  before: { speaker: "운영팀", text: "벽보 한 장 바꾸는 데도 매번 개발자를 불러야 해요." },
  after: { speaker: "운영팀", text: "이제 벽보는 저희가 직접 바꿔 붙여요." },
  setup(stage, solved) {
    const printer = stage.person("printer", 446, 120);
    if (solved) return done;
    const old = POSTERS.map(([x, y]) => stage.prop(PROPS.posterOld, x, y));
    return () => {
      const stops = POSTERS.map(([x], i) => ({ x: x + 6, i })).reverse();
      const points = stops.map((s): [number, number] => [s.x, 116]);
      stage.walk(printer, [...points, [446, 120]], {
        onArrive: (step) => {
          const stop = stops[step];
          if (!stop) return;
          old[stop.i].destroy();
          stage.spark(stop.x, 84, GOLD, 8);
        },
      });
    };
  },
};

/** 창고: 커다란 상자 더미가 작은 상자 하나로 줄어든다 */
const editor: Story = {
  x: 662,
  y: 124,
  stand: [650, 146],
  look: [600, 0],
  before: {
    speaker: "창고지기",
    text: "이 상자가 창고를 다 차지해서, 짐 하나 내보내는 데도 한참 걸려요.",
  },
  after: { speaker: "창고지기", text: "상자 하나로 줄었어요. 내보내는 시간도 절반이 됐고요." },
  setup(stage, solved) {
    stage.person("keeper", 662, 124);
    const small = () => stage.prop(PROPS.boxSmall, 592, 120);
    if (solved) {
      small();
      return done;
    }
    const pile = [
      stage.prop(PROPS.crate, 592, 85).setDepth(stage.y(123)),
      stage.prop(PROPS.crate, 550, 122),
      stage.prop(PROPS.crate, 634, 122),
      stage.prop(PROPS.crateBig, 592, 122),
    ];
    const wall = stage.wall(533, 112, 118, 10);
    return () => {
      pile.forEach((crate, i) =>
        stage.later(i * 450, () => {
          stage.scene.spark(crate.x + crate.width / 2, crate.y + crate.height / 2, DUST, 18);
          crate.destroy();
        }),
      );
      stage.later(pile.length * 450, () => {
        wall.destroy();
        const box = small();
        stage.tween({
          targets: box,
          y: { from: box.y - 30, to: box.y },
          duration: 450,
          ease: "Bounce.easeOut",
        });
      });
    };
  },
};

/** 검문소: 로봇이 검사를 맡고 차단기가 열린다 */
const qa: Story = {
  x: 680,
  y: 324,
  stand: [676, 292],
  look: [690, 0],
  before: {
    speaker: "검수원",
    text: "통과하기 전에 사람이 하나씩 눌러 보고 있어요. 줄이 줄지를 않네요.",
  },
  after: { speaker: "QA 봇", text: "PR이 올라오면 제가 바로 테스트를 돌려요." },
  setup(stage, solved) {
    stage.prop(PROPS.booth, 652, 344);
    stage.wall(636, 328, 30, 16);
    // 검문소 양옆은 옆 건물까지 울타리로 잇는다
    stage.prop(PROPS.picket, 592, 344);
    stage.wall(590, 336, 46, 8);
    stage.prop(PROPS.picket, 712, 344).setCrop(0, 0, 36, 20);
    stage.wall(712, 336, 38, 8);
    if (solved) {
      stage.prop(PROPS.barrierOpen, 668, 344);
      stage.prop(PROPS.robot, 686, 326);
      stage.person("inspector", 648, 288);
      return done;
    }
    const inspector = stage.person("inspector", 680, 324);
    const barrier = stage.prop(PROPS.barrierClosed, 668, 344);
    const wall = stage.wall(666, 338, 46, 6);
    const queue: [LookId, number, number][] = [
      ["visitorA", 704, 322],
      ["visitorB", 706, 298],
      ["visitorC", 704, 274],
    ];
    const visitors = queue.map(([id, x, y]) => stage.person(id, x, y));
    return () => {
      stage.walk(inspector, [[648, 300], [648, 288]]);
      const robot = stage.prop(PROPS.robot, 686, 326).setAlpha(0);
      stage.tween({ targets: robot, alpha: 1, delay: 500, duration: 300 });
      stage.later(700, () => stage.spark(686, 310, GREEN, 16));
      stage.later(1200, () => {
        barrier.destroy();
        wall.destroy();
        stage.prop(PROPS.barrierOpen, 668, 344);
        visitors.forEach((v, i) =>
          stage.later(i * 700, () =>
            stage.walk(v, [[704, 340], [704, 424], [790, 424]], {
              leave: true,
              onArrive: (step) => {
                if (step === 0) stage.spark(704, 322, GREEN, 8);
              },
            }),
          ),
        );
      });
    };
  },
};

/** 우체국: 흩어진 편지가 우체통으로 모이고, 무엇이 나갔는지 알림판에 적힌다 */
const deploy: Story = {
  x: 114,
  y: 122,
  stand: [102, 146],
  look: [76, 0],
  before: {
    speaker: "집배원",
    text: "하루에도 몇 번씩 내보내는데, 뭐가 왜 나갔는지 아는 사람이 없어요.",
  },
  after: { speaker: "집배원", text: "나갈 때마다 무엇이 바뀌었는지 알림판에 바로 떠요." },
  setup(stage, solved) {
    stage.person("postman", 114, 122);
    stage.prop(PROPS.mailbox, 22, 118, true);
    if (solved) {
      stage.prop(PROPS.notice, 62, 120, true);
      return done;
    }
    const letters = [
      [44, 116], [58, 128], [72, 114], [40, 138], [84, 134], [66, 142], [92, 118], [52, 122],
    ].map(([x, y]) => stage.prop(PROPS.envelope, x, y));
    return () => {
      letters.forEach((letter, i) =>
        stage.tween({
          targets: letter,
          x: stage.x(16),
          y: { value: stage.y(98), ease: "Back.easeIn" },
          delay: i * 180,
          duration: 520,
          onComplete: () => {
            letter.destroy();
            stage.spark(22, 100, GOLD, 5);
          },
        }),
      );
      stage.later(letters.length * 180 + 600, () => {
        const board = stage.prop(PROPS.notice, 62, 120, true);
        stage.tween({
          targets: board,
          y: { from: board.y + 12, to: board.y },
          alpha: { from: 0, to: 1 },
          duration: 320,
          ease: "Back.easeOut",
        });
        stage.later(300, () => stage.spark(62, 96, GREEN, 18));
      });
    };
  },
};

/** 극장: 꺼져 있던 화면에 생방송이 나오고 사람들이 모인다 */
const webinar: Story = {
  x: 182,
  y: 122,
  stand: [166, 138],
  look: [110, 34],
  before: {
    speaker: "극장 직원",
    text: "보고 싶다는 강연은 있는데, 여기서 바로 틀 방법이 없어요.",
  },
  after: { speaker: "극장 직원", text: "예약한 강연을 이 자리에서 생방송으로 볼 수 있어요." },
  setup(stage, solved) {
    stage.person("usher", 182, 122);
    const screen = stage.scene.add
      .image(stage.x(SCREEN.x), stage.y(SCREEN.y), "screen-0")
      .setOrigin(0)
      .setDepth(0);
    const audience = (
      [["customerE", 76, 130], ["neighbor", 100, 132], ["visitorB", 124, 130]] as const
    ).map(([id, x, y]) => stage.person(id, x, y));
    const play = () => {
      // 관객은 뒤돌아 화면을 본다
      audience.forEach((p) => p.stop().setFrame(4));
      let frame = 1;
      screen.setTexture("screen-1");
      stage.scene.time.addEvent({
        delay: 700,
        loop: true,
        callback: () => {
          frame = 3 - frame;
          screen.setTexture(`screen-${frame}`);
        },
      });
    };
    const join = (id: LookId, from: number, x: number, y: number) => {
      const person = stage.person(id, from, y);
      stage.walk(person, [[x, y]], { onDone: () => person.stop().setFrame(4) });
    };
    if (solved) {
      play();
      return done;
    }
    return () => {
      // 켜지기 전에 화면이 깜빡인다
      [0, 160, 260, 420].forEach((ms, i) =>
        stage.later(ms, () => screen.setTexture(`screen-${i % 2 ? 0 : 1}`)),
      );
      stage.later(620, () => {
        play();
        stage.spark(110, 16, GOLD, 22);
      });
      stage.later(900, () => {
        join("customerD", -40, 52, 134);
        join("visitorA", 252, 146, 136);
      });
    };
  },
};

/** 페인트 가게: 제각각이던 파란색 판이 하나로 맞춰진다 */
const design: Story = {
  x: 176,
  y: 122,
  stand: [164, 146],
  look: [98, 0],
  before: {
    speaker: "페인트공",
    text: "다 같은 파란색이라는데, 판마다 색이 조금씩 달라요. 뭘 기준으로 칠하죠?",
  },
  after: { speaker: "페인트공", text: "색마다 이름을 정해 두니, 어디를 칠해도 똑같이 나와요." },
  setup(stage, solved) {
    const painter = stage.person("painter", 176, 122);
    const at = (i: number) => 24 + i * 23;
    const boards = Array.from({ length: SWATCH_COUNT }, (_, i) =>
      stage.picture(`swatch-${solved ? "new" : "old"}-${i}`, at(i), 118),
    );
    if (solved) return done;
    return () => {
      const order = boards.map((_, i) => i).reverse();
      const points = order.map((i): [number, number] => [at(i) + 8, 128]);
      stage.walk(painter, [...points, [176, 128], [176, 122]], {
        onArrive: (step) => {
          const i = order[step];
          if (i === undefined) return;
          boards[i].setTexture(`swatch-new-${i}`);
          stage.spark(at(i), 102, [0x2563eb, 0x8fb4ff, 0xffffff], 8);
        },
      });
    };
  },
};

/** 시계탑: 종이 울리고 흩어져 있던 사람들이 제때 모인다 */
const meeting: Story = {
  x: 92,
  y: 124,
  stand: [78, 146],
  look: [34, 34],
  before: {
    speaker: "직장인",
    text: "회의가 있었다고요? 공지가 워낙 많아서 못 봤어요.",
  },
  after: { speaker: "직장인", text: "시작 10분 전이면 알아서 알려 주니, 이제 안 늦어요." },
  setup(stage, solved) {
    stage.person("colleague", 92, 124);
    const bell = stage.scene.add
      .image(stage.x(30), stage.y(22), PROPS.bell.key)
      .setOrigin(0.5, 0)
      .setDepth(1);
    const ring = (repeat: number) =>
      stage.tween({
        targets: bell,
        angle: { from: -22, to: 22 },
        duration: 260,
        yoyo: true,
        repeat,
        ease: "Sine.easeInOut",
        onComplete: () => bell.setAngle(0),
      });
    const ringNow = () => {
      ring(5);
      stage.spark(30, 30, GOLD, 10);
    };
    const members: [LookId, [number, number], [number, number]][] = [
      ["repB", [-120, 140], [6, 132]],
      ["customerA", [190, 142], [54, 134]],
      ["visitorC", [-90, 148], [20, 144]],
      ["customerB", [170, 148], [42, 146]],
    ];
    // 모인 뒤로도 가끔 종이 울린다
    const keepRinging = () =>
      stage.scene.time.addEvent({ delay: 9000, loop: true, callback: ringNow });
    if (solved) {
      members.forEach(([id, , [x, y]]) => stage.person(id, x, y));
      keepRinging();
      return done;
    }
    return () => {
      ringNow();
      members.forEach(([id, [fx, fy], to], i) =>
        stage.later(500 + i * 200, () => stage.walk(stage.person(id, fx, fy), [to])),
      );
      keepRinging();
    };
  },
};

/** 정비소: 짐을 잔뜩 실어 못 움직이던 차가 가볍게 출발한다 */
const speed: Story = {
  x: 128,
  y: 128,
  stand: [140, 146],
  look: [84, -10],
  before: {
    speaker: "정비사",
    text: "짐을 몽땅 싣고 출발하려니, 시동 거는 데만 한참 걸려요.",
  },
  after: { speaker: "정비사", text: "당장 필요한 것만 실었더니 바로 출발해요." },
  setup(stage, solved) {
    stage.person("mechanic", 128, 128);
    if (solved) {
      stage.prop(PROPS.carLight, 70, 186);
      return done;
    }
    const car = stage.prop(PROPS.carHeavy, 70, 186);
    const shake = stage.tween({ targets: car, x: car.x + 1, duration: 70, yoyo: true, repeat: -1 });
    const smoke = stage.scene.time.addEvent({
      delay: 420,
      loop: true,
      callback: () => stage.spark(36, 178, [0x8d8794, 0xb9b4ba, 0x6c6672], 3),
    });
    return () => {
      shake.stop();
      smoke.remove();
      [[52, 142], [72, 138], [58, 130], [78, 128]].forEach(([x, y], i) =>
        stage.later(i * 220, () => stage.spark(x, y, DUST, 14)),
      );
      stage.later(900, () => {
        car.destroy();
        const light = stage.prop(PROPS.carLight, 70, 186);
        const home = light.x;
        // 한 바퀴 돌고 제자리로 온다
        stage.tween({
          targets: light,
          x: home + 420,
          delay: 250,
          duration: 1100,
          ease: "Cubic.easeIn",
          onComplete: () => {
            light.x = home - 420;
            stage.tween({ targets: light, x: home, duration: 1200, ease: "Cubic.easeOut" });
          },
        });
      });
    };
  },
};

/** 건축 사무소: 흩어진 부품이 같이 쓰는 것끼리 쌓인다 */
const architecture: Story = {
  x: 132,
  y: 124,
  stand: [118, 146],
  look: [70, 0],
  before: {
    speaker: "건축가",
    text: "집을 고치려는데 부품이 여기저기 흩어져 있어요. 하나를 빼면 어디가 무너질지 모르겠어요.",
  },
  after: { speaker: "건축가", text: "같이 쓰는 것끼리 모아 두니, 어디를 고치면 되는지 바로 보여요." },
  setup(stage, solved) {
    stage.person("architect", 132, 124);
    const tidy = (i: number): [number, number] => [26 + (i % 3) * 30, 128 - Math.floor(i / 3) * 12];
    const messy: [number, number][] = [
      [94, 138], [16, 116], [58, 142], [40, 112], [78, 120], [24, 140], [102, 116], [62, 124], [8, 132],
    ];
    const blocks = messy.map((from, i) => {
      const [x, y] = solved ? tidy(i) : from;
      const block = stage.picture(`block-${i % BLOCK_COLORS.length}`, x, y);
      return solved ? block.setDepth(stage.y(128) + i / 10) : block;
    });
    if (solved) return done;
    return () => {
      blocks.forEach((block, i) => {
        const [x, y] = tidy(i);
        stage.tween({
          targets: block,
          x: stage.x(x),
          y: stage.y(y),
          delay: i * 230,
          duration: 480,
          ease: "Back.easeOut",
          onStart: () => block.setDepth(stage.y(128) + i / 10),
          onComplete: () => stage.spark(x, y - 6, GOLD, 4),
        });
      });
    };
  },
};

/** 약재상: 아는 약재는 서랍으로 들어가고, 애매한 하나는 주인이 직접 본다 */
const catalog: Story = {
  x: 86,
  y: 124,
  stand: [74, 146],
  look: [46, 0],
  before: {
    speaker: "약재상 주인",
    text: "약재를 알아야 어느 서랍에 넣을지 정하죠. 그래서 하나하나 제가 다 봐야 해요.",
  },
  after: {
    speaker: "약재상 주인",
    text: "확실한 건 알아서 서랍에 들어가요. 저는 애매한 것만 살펴보면 돼요.",
  },
  setup(stage, solved) {
    stage.person("herbalist", 86, 124);
    const label = () =>
      stage.scene.add
        .image(stage.x(DRAWERS.x), stage.y(DRAWERS.y), "drawer-labels")
        .setOrigin(0)
        .setDepth(0);
    const unsure: [number, number] = [66, 128];
    if (solved) {
      label();
      stage.picture("herb-1", ...unsure);
      return done;
    }
    const pile: [number, number][] = [
      [10, 116], [24, 124], [40, 114], [14, 136], [54, 120], [32, 138], [48, 132], [4, 126], [62, 140],
    ];
    const herbs = pile.map(([x, y], i) => stage.picture(`herb-${i % HERB_COLORS.length}`, x, y));
    return () => {
      const last = herbs.length - 1;
      herbs.forEach((herb, i) => {
        if (i === last) return;
        const row = i % HERB_COLORS.length;
        const x = DRAWERS.x + 8 + ((i * 17) % (DRAWERS.w - 14));
        const y = DRAWERS.y + 10 + row * 8;
        stage.tween({
          targets: herb,
          x: stage.x(x),
          y: stage.y(y),
          scale: 0.5,
          delay: i * 220,
          duration: 480,
          ease: "Cubic.easeIn",
          onComplete: () => {
            herb.destroy();
            stage.spark(x, y, GOLD, 5);
          },
        });
      });
      stage.later(last * 220 + 500, () => {
        const labels = label().setAlpha(0);
        stage.tween({ targets: labels, alpha: 1, duration: 400 });
        herbs[last].setTexture("herb-1");
        stage.tween({
          targets: herbs[last],
          x: stage.x(unsure[0]),
          y: stage.y(unsure[1]),
          duration: 500,
          ease: "Sine.easeInOut",
        });
      });
    };
  },
};

/** 연습실: 하나뿐이던 부스가 사람마다 하나씩 생긴다 */
const testenv: Story = {
  x: 108,
  y: 124,
  stand: [96, 146],
  look: [56, 0],
  before: {
    speaker: "개발자",
    text: "부스가 하나라 다 같이 써요. 서로 섞여서 누구 때문에 틀린 건지 모르겠어요.",
  },
  after: {
    speaker: "개발자",
    text: "버튼만 누르면 제 부스가 생겨요. 옆 사람 신경 안 쓰고 확인할 수 있어요.",
  },
  setup(stage, solved) {
    stage.person("tester", 108, 124);
    const rooms = [16, 48, 80];
    stage.prop(PROPS.practiceRoom, rooms[0], 116, true);
    const face = (p: ReturnType<Stage["person"]>) => p.stop().setFrame(4);
    const users: [LookId, number, number][] = [
      ["repB", 8, 130],
      ["visitorA", 22, 134],
      ["customerE", 36, 130],
    ];
    if (solved) {
      rooms.slice(1).forEach((x) => stage.prop(PROPS.practiceRoom, x, 116, true));
      users.forEach(([id], i) => face(stage.person(id, rooms[i], 130)));
      return done;
    }
    const people = users.map(([id, x, y]) => stage.person(id, x, y));
    return () => {
      rooms.slice(1).forEach((x, i) =>
        stage.later(300 + i * 600, () => {
          const room = stage.prop(PROPS.practiceRoom, x, 116, true);
          stage.tween({
            targets: room,
            y: { from: room.y - 40, to: room.y },
            alpha: { from: 0, to: 1 },
            duration: 420,
            ease: "Bounce.easeOut",
          });
          stage.later(380, () => stage.spark(x, 108, GREEN, 16));
        }),
      );
      stage.later(1500, () =>
        people.forEach((p, i) =>
          stage.walk(p, [[rooms[i], 136], [rooms[i], 130]], { onDone: () => face(p) }),
        ),
      );
    };
  },
};

export const STORIES: Record<WorkId, Story> = {
  matching,
  cms,
  qa,
  editor,
  design,
  architecture,
  deploy,
  meeting,
  speed,
  webinar,
  catalog,
  testenv,
};
