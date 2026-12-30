/** 사이드 프로젝트와 병합된 오픈소스 기여. 내용은 portfolio.whybusyy.com 기준 */
export interface SideProject {
  id: string;
  title: string;
  category: string;
  description: string;
  stack: string;
  image: { src: string; width: number; height: number };
  links: { label: string; url: string }[];
}

export const SIDE_PROJECTS: SideProject[] = [
  {
    id: "couple-duty",
    title: "커플듀티",
    category: "iOS 앱",
    description:
      "교대근무를 하는 커플을 위한 공유 달력 앱입니다. 두 사람의 근무를 겹쳐 같이 쉬는 날을 찾아 주고, 근무표 사진을 올리면 AI가 한 달 근무를 채웁니다. 혼자 기획하고 만들어 2026년 11월 App Store에 출시했습니다.",
    stack: "Flutter · Firebase · Claude API · Swift",
    image: { src: "/side/couple-duty.webp", width: 1440, height: 900 },
    links: [{ label: "App Store", url: "https://apps.apple.com/kr/app/id6831926286" }],
  },
  {
    id: "type",
    title: "개발자의 타자 연습",
    category: "웹 서비스",
    description:
      "한글·영어 자리연습부터 1분 타수 테스트까지 지원하는 타자 연습 사이트입니다. 알고리즘 코드 41개를 Python, Java, JavaScript로 따라 치고, 개발 용어 140개는 동작 원리를 애니메이션으로 보며 익힐 수 있습니다.",
    stack: "Svelte 5 · Vite · Cloudflare Workers · Playwright",
    image: { src: "/side/type-code.webp", width: 1680, height: 1050 },
    links: [{ label: "사이트 열기", url: "https://type.whybusyy.com" }],
  },
  {
    id: "http-journey",
    title: "http-journey",
    category: "웹 서비스",
    description:
      "주니어 개발자를 위한 인터랙티브 페이지입니다. 주문 버튼을 누른 순간부터 화면이 바뀌기까지 HTTP 요청이 거치는 9단계를 스크롤로 따라갑니다. 단계별 소요 시간의 근거도 문서로 남겼습니다.",
    stack: "Astro · React · TypeScript · Tailwind CSS",
    image: { src: "/side/http-journey.webp", width: 960, height: 600 },
    links: [
      { label: "사이트 열기", url: "https://http-journey.whybusyy.com" },
      { label: "GitHub", url: "https://github.com/WhyBusyy/http-journey" },
    ],
  },
  {
    id: "routine-check",
    title: "루틴 체크",
    category: "iOS 앱",
    description:
      "App Store에 출시한 습관 기록 앱입니다. 홈 화면 위젯 3종을 Swift로 직접 만들었고, 12주 동안의 기록을 히트맵으로 보여 줍니다.",
    stack: "React Native · Expo · Swift · Skia",
    image: { src: "/side/routine-check.webp", width: 314, height: 680 },
    links: [
      {
        label: "App Store",
        url: "https://apps.apple.com/kr/app/%EB%A3%A8%ED%8B%B4-%EC%B2%B4%ED%81%AC-%EB%A7%A4%EC%9D%BC-%EC%8A%B5%EA%B4%80-%ED%8A%B8%EB%9E%98%EC%BB%A4/id6762101450",
      },
      { label: "GitHub", url: "https://github.com/WhyBusyy/routine-check-app" },
    ],
  },
  {
    id: "tiptap-editor-kit",
    title: "tiptap-editor-kit",
    category: "npm 패키지",
    description:
      "회사에서 에디터를 마이그레이션하며 만든 에디터를 npm 패키지로 분리했습니다. React와 Vanilla JS를 모두 지원하고, 툴바와 이미지 업로드 기능을 제공합니다.",
    stack: "Tiptap · ProseMirror · TypeScript · React",
    image: { src: "/side/tiptap-editor-kit.webp", width: 1512, height: 861 },
    links: [
      { label: "써 보기", url: "https://portfolio.whybusyy.com/demo/tiptap-editor-kit" },
      { label: "npm", url: "https://www.npmjs.com/package/tiptap-editor-kit" },
      { label: "GitHub", url: "https://github.com/WhyBusyy/tiptap-editor-kit" },
    ],
  },
  {
    id: "tui-games",
    title: "TUI Games",
    category: "터미널 게임",
    description:
      "터미널에서 실행하는 미니게임 4종입니다(Snake, Tetris, Sudoku, Galaga). 의존성 없이 Node.js 표준 라이브러리만 사용했고, 변경된 셀만 다시 그리는 렌더러를 직접 구현했습니다. 테스트 68개를 작성했습니다.",
    stack: "Node.js · JavaScript · ANSI · node:test",
    image: { src: "/side/tui-games.webp", width: 1093, height: 683 },
    links: [{ label: "GitHub", url: "https://github.com/WhyBusyy/tui-games" }],
  },
  {
    id: "re-gym",
    title: "Re:Gym",
    category: "모바일 앱",
    description:
      "중고 헬스 기구 거래 앱입니다. Flutter 앱과 관리자 웹을 맡아 상품 등록과 검색, 실시간 채팅을 만들었습니다. MVP를 마치고 TestFlight로 테스트하고 있습니다.",
    stack: "Flutter · Dart · STOMP · Firebase · Next.js",
    image: { src: "/side/re-gym.webp", width: 1600, height: 1000 },
    links: [],
  },
  {
    id: "portfolio",
    title: "포트폴리오 사이트",
    category: "웹사이트",
    description:
      "회사에서 한 작업을 자세히 정리한 사이트입니다. 'Why so busyy?'라는 질문에 답하고, 그 근거를 스크롤 순서대로 보여 줍니다. 종이 팻말의 찢어진 가장자리는 코드로 만들었습니다.",
    stack: "Next.js · TypeScript · CSS Modules · SVG",
    image: { src: "/side/portfolio-2026.webp", width: 960, height: 600 },
    links: [
      { label: "사이트 열기", url: "https://portfolio.whybusyy.com" },
      { label: "GitHub", url: "https://github.com/WhyBusyy/portfolio" },
    ],
  },
];

export const OSS_CONTRIBUTIONS = [
  {
    repo: "facebook/lexical",
    pr: 8214,
    url: "https://github.com/facebook/lexical/pull/8214",
    summary: "Playground의 LayoutContainerNode import 방식을 고쳤습니다.",
  },
  {
    repo: "Tencent/BrowserSkill",
    pr: 360,
    url: "https://github.com/Tencent/BrowserSkill/pull/360",
    summary: "확장 프로그램 팝업의 비활성 버튼에 안내 문구를 넣었습니다(10개 언어).",
  },
];
