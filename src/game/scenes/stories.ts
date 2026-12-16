import type { Talk } from "@/game/EventBus";
import type { WorkId } from "@/data/works";
import type { LookId } from "@/game/art/characters";
import { POSTERS, PROPS } from "@/game/art/street";
import type { StreetScene } from "@/game/scenes/StreetScene";

type Line = Pick<Talk, "speaker" | "text">;

export interface Story {
  /** 말을 거는 사람 위치 */
  x: number;
  y: number;
  /** 순간이동해 설 자리 */
  stand: [number, number];
  before: Line;
  after: Line;
  /** 장소를 꾸미고, 문제를 풀었을 때 재생할 장면을 돌려준다 */
  setup: (scene: StreetScene, solved: boolean) => () => void;
}

const GREEN = [0x3ddc84, 0x22a565, 0xffffff];
const DUST = [0xe9b57c, 0xd08f55, 0xfff0d2];

/** 약국: 줄이 흩어지고 손님마다 담당자가 온다 */
const matching: Story = {
  x: 220,
  y: 120,
  stand: [206, 144],
  before: {
    speaker: "약사",
    text: "거래를 신청했는데, 담당자가 안 정해져서 승인을 못 받고 있어요.",
  },
  after: { speaker: "약사", text: "이제 신청의 90% 이상은 담당자가 자동으로 정해져요." },
  setup(scene, solved) {
    scene.person("pharmacist", 220, 120);
    if (solved) {
      scene.person("customerA", 262, 132);
      scene.person("repA", 280, 132);
      scene.person("customerB", 372, 138);
      scene.person("repB", 390, 138);
      return () => {};
    }
    const queue: [LookId, number, number][] = [
      ["customerA", 252, 123],
      ["customerB", 272, 125],
      ["customerC", 292, 123],
      ["customerD", 312, 125],
      ["customerE", 332, 123],
    ];
    const [a, b, c, d, e] = queue.map(([id, x, y]) => scene.person(id, x, y, true));
    return () => {
      scene.walk(a, [[262, 132]]);
      scene.walk(b, [[b.x, 138], [372, 138]]);
      // 나머지 손님은 볼일을 마치고 길을 건너 떠난다
      scene.walk(c, [[c.x, 244], [-20, 244]], { leave: true });
      scene.walk(d, [[d.x, 250], [-20, 250]], { leave: true });
      scene.walk(e, [[e.x, 240], [780, 240]], { leave: true });
      // 담당자들은 약국과 인쇄소 사이 골목에서 나온다
      scene.walk(scene.person("repA", 336, 108), [[336, 132], [280, 132]]);
      scene.time.delayedCall(900, () =>
        scene.walk(scene.person("repB", 336, 108), [[336, 138], [390, 138]]),
      );
    };
  },
};

/** 인쇄소: 운영팀이 낡은 벽보를 직접 새것으로 바꾼다 */
const cms: Story = {
  x: 446,
  y: 120,
  stand: [436, 146],
  before: { speaker: "운영팀", text: "벽보 한 장 바꾸는 데도 매번 개발자를 불러야 해요." },
  after: { speaker: "운영팀", text: "이제 벽보는 저희가 직접 바꿔 붙여요." },
  setup(scene, solved) {
    const printer = scene.person("printer", 446, 120);
    if (solved) return () => {};
    const old = POSTERS.map(([x, y]) => scene.placeProp(PROPS.posterOld, x, y));
    return () => {
      const stops = POSTERS.map(([x], i) => ({ x: x + 6, i })).reverse();
      const points = stops.map((s): [number, number] => [s.x, 116]);
      scene.walk(printer, [...points, [446, 120]], {
        onArrive: (step) => {
          const stop = stops[step];
          if (!stop) return;
          old[stop.i].destroy();
          scene.spark(stop.x, 84, [0xffcf3f, 0x8ed7ff, 0xffffff], 8);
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
  before: {
    speaker: "창고지기",
    text: "이 상자가 창고를 다 차지해서, 짐 하나 내보내는 데도 한참 걸려요.",
  },
  after: { speaker: "창고지기", text: "상자 하나로 줄었어요. 내보내는 시간도 절반이 됐고요." },
  setup(scene, solved) {
    scene.person("keeper", 662, 124);
    const small = () => scene.placeProp(PROPS.boxSmall, 592, 120);
    if (solved) {
      small();
      return () => {};
    }
    const pile = [
      scene.placeProp(PROPS.crate, 592, 85).setDepth(123),
      scene.placeProp(PROPS.crate, 550, 122),
      scene.placeProp(PROPS.crate, 634, 122),
      scene.placeProp(PROPS.crateBig, 592, 122),
    ];
    const wall = scene.addWall(533, 112, 118, 10);
    return () => {
      pile.forEach((crate, i) =>
        scene.time.delayedCall(i * 450, () => {
          scene.spark(crate.x + crate.width / 2, crate.y + crate.height / 2, DUST, 18);
          crate.destroy();
        }),
      );
      scene.time.delayedCall(pile.length * 450, () => {
        wall.destroy();
        const box = small();
        scene.tweens.add({ targets: box, y: { from: box.y - 30, to: box.y }, duration: 450, ease: "Bounce.easeOut" });
      });
    };
  },
};

/** 검문소: 로봇이 검사를 맡고 차단기가 열린다 */
const qa: Story = {
  x: 680,
  y: 324,
  stand: [676, 292],
  before: {
    speaker: "검수원",
    text: "통과하기 전에 사람이 하나씩 눌러 보고 있어요. 줄이 줄지를 않네요.",
  },
  after: { speaker: "QA 봇", text: "PR이 올라오면 제가 바로 테스트를 돌려요." },
  setup(scene, solved) {
    scene.placeProp(PROPS.booth, 652, 344);
    scene.addWall(636, 328, 30, 16);
    if (solved) {
      scene.placeProp(PROPS.barrierOpen, 668, 344);
      scene.placeProp(PROPS.robot, 686, 326);
      scene.person("inspector", 648, 288);
      return () => {};
    }
    const inspector = scene.person("inspector", 680, 324);
    const barrier = scene.placeProp(PROPS.barrierClosed, 668, 344);
    const wall = scene.addWall(666, 338, 46, 6);
    const queue: [LookId, number, number][] = [
      ["visitorA", 704, 322],
      ["visitorB", 706, 298],
      ["visitorC", 704, 274],
    ];
    const visitors = queue.map(([id, x, y]) => scene.person(id, x, y));
    return () => {
      scene.walk(inspector, [[648, 300], [648, 288]]);
      const robot = scene.placeProp(PROPS.robot, 686, 326).setAlpha(0);
      scene.tweens.add({ targets: robot, alpha: 1, delay: 500, duration: 300 });
      scene.time.delayedCall(700, () => scene.spark(686, 310, GREEN, 16));
      scene.time.delayedCall(1200, () => {
        barrier.destroy();
        wall.destroy();
        scene.placeProp(PROPS.barrierOpen, 668, 344);
        visitors.forEach((v, i) =>
          scene.time.delayedCall(i * 700, () =>
            scene.walk(v, [[704, 340], [704, 424], [790, 424]], {
              leave: true,
              onArrive: (step) => {
                if (step === 0) scene.spark(704, 322, GREEN, 8);
              },
            }),
          ),
        );
      });
    };
  },
};

export const STORIES: Record<WorkId, Story> = { matching, cms, qa, editor };

