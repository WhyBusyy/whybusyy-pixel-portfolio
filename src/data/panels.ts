import { SIDE_PROJECTS } from "@/data/side";

export type PanelName = "work" | "side" | "oss" | "about" | "projects" | "making" | "map";

/** 열 정보 창과 그 안의 탭 */
export interface Target {
  panel: PanelName;
  tab?: string;
}

export const ABOUT_TABS = [
  { id: "intro", label: "소개" },
  { id: "how", label: "일하는 방식" },
  { id: "skills", label: "기술" },
  { id: "contact", label: "연락" },
];

/** 지도에 찍는 장소. x·y 는 거리 그림 안의 위치 */
export const PLACES: {
  name: string;
  topic: string;
  target: Target;
  x: number;
  y: number;
  /** 좁은 지도에서 옆 이름표와 겹치지 않게 이름을 점 위에 둔다 */
  above?: boolean;
}[] = [
  { name: "약국", topic: "자동매칭", target: { panel: "work", tab: "matching" }, x: 238, y: 84 },
  { name: "콘텐츠 인쇄소", topic: "자체 CMS", target: { panel: "work", tab: "cms" }, x: 432, y: 84, above: true },
  { name: "에디터 창고", topic: "에디터 교체", target: { panel: "work", tab: "editor" }, x: 628, y: 84 },
  { name: "QA 검문소", topic: "QA 봇", target: { panel: "work", tab: "qa" }, x: 662, y: 318 },
  { name: "오락실", topic: "사이드 프로젝트", target: { panel: "side", tab: SIDE_PROJECTS[0].id }, x: 186, y: 390 },
  { name: "게시판", topic: "오픈소스", target: { panel: "oss" }, x: 350, y: 390, above: true },
  { name: "카페 도토리", topic: "소개 · 연락", target: { panel: "about", tab: "intro" }, x: 504, y: 390 },
];

