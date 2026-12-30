/** 카페에서 보여 주는 소개. 내용은 portfolio.whybusyy.com 과 채용 플랫폼 자기소개 기준 */
export const TAGLINE = "문제를 먼저 찾고, 기어이 자동화하고, 끝까지 고치느라 바쁩니다.";
export const EMAIL = "ybg6152@naver.com";
export const GITHUB_URL = "https://github.com/WhyBusyy";

export const INTRO = [
  "의약품 직거래 통합관리 플랫폼 '플랫팜'의 프론트엔드 개발을 맡아, 서비스 아키텍처 개선과 개발 자동화를 주도하고 있습니다.",
  "원래 프론트엔드 담당인데, 어느새 서버와 배포 자동화까지 만들고 있습니다. 영업 담당자 자동매칭, 자체 CMS, QA 봇은 모두 직접 제안하고 개발한 프로젝트입니다.",
];

export const FACTS = [
  { label: "경력", lines: ["주식회사 루멘테라", "2024년 5월 ~ 현재"] },
  { label: "학력", lines: ["한국해양대학교 동아시아학", "2013년 3월 ~ 2021년 2월"] },
  { label: "자격증", lines: ["정보처리기사 (2024년 6월)", "SQLD (2024년 4월)"] },
  { label: "어학", lines: ["영어 OPIc IM1, TOEIC 800", "일본어 기초 회화"] },
];

export const BEYOND_CODE = [
  {
    title: "개인 쇼핑몰 운영",
    text: "월매출 1,000만 원 이상을 달성했습니다. 사용자의 구매 여정을 직접 경험하며 쌓은 감각을 UI/UX 설계에 반영합니다.",
  },
  {
    title: "SNS 계정 운영",
    text: "팔로워 1만 명 이상을 달성했습니다. 만드는 사람이 아니라 보는 사용자 기준으로 판단하는 습관을 UI와 문구에 적용합니다.",
  },
  {
    title: "다양한 업계 경험",
    text: "제약 회사와 금융 회사에서 근무했습니다. 새로운 도메인의 비즈니스 로직을 빠르게 파악해 개발에 반영합니다.",
  },
];

export const PRINCIPLES = [
  {
    title: "필요한 일은 먼저 제안합니다",
    text: "같은 일이 반복되는 게 보이면 그냥 넘기지 않습니다. QA 봇, 자체 CMS, 배포 알림 모두 문제를 정리해 해결안을 기획하고, 팀에 제안해 직접 만들었습니다.",
  },
  {
    title: "근거를 보고 구조를 정합니다",
    text: "좋은 구조인지는 방법론이 아니라 우리 코드가 결정한다고 봅니다. 후보 네 가지를 비교하고 의존성을 전수조사해, 완전한 Vertical Slice 대신 하이브리드 구조를 택했습니다.",
  },
  {
    title: "AI에 안전장치를 붙입니다",
    text: "검증이 자동화돼 있으면 AI 산출물을 더 과감하게 쓸 수 있습니다. 테스트 생성 파이프라인에 문법 검증과 DB Read-only를 적용해 실제 데이터를 건드리지 않게 했습니다. 팀 내 AI 활용 사례를 공유하는 시간도 제안했습니다.",
  },
  {
    title: "규칙은 검사 도구와 문서로 남깁니다",
    text: "규칙을 사람 기억에 맡기면 시간이 지나면서 무너집니다. 아키텍처 규칙은 검증 도구로, 디자인 시스템 규칙은 문서로 남겼습니다.",
  },
];

/** core 는 주력으로 쓰는 기술 */
export const SKILLS = [
  {
    title: "프론트엔드",
    core: [
      "TypeScript",
      "Next.js / React",
      "SSR / RSC",
      "Zustand",
      "TanStack Query",
      "React Hook Form",
      "Tailwind CSS",
    ],
    others: ["Emotion", "MUI", "Vite", "Webpack", "Framer Motion", "Svelte", "Astro", "Phaser"],
  },
  { title: "백엔드", core: [], others: ["Node.js", "NestJS", "Express", "SQL", "Firebase"] },
  {
    title: "인프라·배포",
    core: ["GitHub Actions"],
    others: ["AWS", "Docker", "Vercel", "Cloudflare Workers"],
  },
  { title: "테스트", core: ["Playwright"], others: ["Jest", "Testing Library", "Stagehand", "Vitest"] },
  { title: "모바일", core: [], others: ["Flutter", "Dart", "React Native", "Expo", "Swift"] },
  { title: "디자인·AI 도구", core: ["Figma", "Claude Code"], others: [] },
];
