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
  { id: "beyond", label: "개발 밖 이야기" },
  { id: "contact", label: "연락" },
];

/** 지도에 찍는 장소. x·y 는 동네 그림 안의 위치 */
export const PLACES: {
  name: string;
  topic: string;
  target: Target;
  x: number;
  y: number;
  /** 옆 이름표와 겹치지 않게 이름을 점 위에 둔다 */
  above?: boolean;
}[] = [
  { name: "우체국", topic: "배포 알림", target: { panel: "work", tab: "deploy" }, x: 246, y: 104 },
  { name: "약국", topic: "자동매칭", target: { panel: "work", tab: "matching" }, x: 446, y: 104 },
  { name: "동네 극장", topic: "웨비나", target: { panel: "work", tab: "webinar" }, x: 690, y: 104 },
  { name: "페인트 가게", topic: "디자인 시스템", target: { panel: "work", tab: "design" }, x: 965, y: 104 },
  { name: "포장마차", topic: "개발 밖 이야기", target: { panel: "about", tab: "beyond" }, x: 132, y: 424 },
  { name: "게시판", topic: "오픈소스", target: { panel: "oss" }, x: 282, y: 384, above: true },
  { name: "카페 도토리", topic: "소개 · 연락", target: { panel: "about", tab: "intro" }, x: 526, y: 404 },
  { name: "시계탑", topic: "회의 알림", target: { panel: "work", tab: "meeting" }, x: 730, y: 404 },
  { name: "연습실", topic: "테스트 환경", target: { panel: "work", tab: "testenv" }, x: 906, y: 452 },
  { name: "콘텐츠 인쇄소", topic: "자체 CMS", target: { panel: "work", tab: "cms" }, x: 1140, y: 404 },
  { name: "오락실", topic: "사이드 프로젝트", target: { panel: "side", tab: SIDE_PROJECTS[0].id }, x: 252, y: 704 },
  { name: "약재상", topic: "상품 분류", target: { panel: "work", tab: "catalog" }, x: 414, y: 648, above: true },
  { name: "정비소", topic: "성능 최적화", target: { panel: "work", tab: "speed" }, x: 560, y: 704 },
  { name: "QA 검문소", topic: "QA 봇", target: { panel: "work", tab: "qa" }, x: 750, y: 640, above: true },
  { name: "건축 사무소", topic: "아키텍처", target: { panel: "work", tab: "architecture" }, x: 918, y: 704 },
  { name: "에디터 창고", topic: "에디터 교체", target: { panel: "work", tab: "editor" }, x: 1152, y: 704 },
];
