import type { WorkId } from "@/data/works";

export interface JoystickVec {
  x: number;
  y: number;
}

/** 가까이 간 사람이 건네는 말 */
export interface Talk {
  workId: WorkId;
  speaker: string;
  text: string;
  action: string;
}

type EventMap = {
  /** 게임 → 화면 */
  "game:ready": () => void;
  "talk:show": (talk: Talk) => void;
  "talk:hide": () => void;
  /** 말풍선 꼬리가 닿을 화면 좌표(px) */
  "talk:move": (x: number, y: number) => void;
  "panel:open": (workId: WorkId) => void;
  /** 거리 전체에서 주인공 위치 (0~1) */
  "player:move": (x: number, y: number) => void;

  /** 화면 → 게임 */
  "game:start": () => void;
  "panel:change": (open: boolean) => void;
  "work:solve": (workId: WorkId) => void;
  "player:warp": (workId: WorkId) => void;
  "input:joystick": (vec: JoystickVec) => void;
  "input:action": () => void;
};

type EventName = keyof EventMap;

type AnyListener = (...args: unknown[]) => void;

const listeners: Record<string, Set<AnyListener>> = {};

export const eventBus = {
  /** 등록을 푸는 함수를 돌려준다 */
  on<K extends EventName>(event: K, handler: EventMap[K]) {
    const set = (listeners[event] ??= new Set());
    set.add(handler as AnyListener);
    return () => void set.delete(handler as AnyListener);
  },
  emit<K extends EventName>(event: K, ...args: Parameters<EventMap[K]>) {
    listeners[event]?.forEach((h) => h(...(args as unknown[])));
  },
};
