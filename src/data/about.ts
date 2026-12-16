/** 카페에서 보여 주는 소개. 내용은 portfolio.whybusyy.com 과 채용 플랫폼 자기소개 기준 */
export const TAGLINE = "문제를 먼저 찾아, 실제로 쓰이는 해결책을 만듭니다.";
export const EMAIL = "ybg6152@naver.com";
export const GITHUB_URL = "https://github.com/WhyBusyy";

export const INTRO = [
  "의약품 직거래 통합관리 플랫폼 '플랫팜'의 프론트엔드 개발을 맡아, 서비스 아키텍처 개선과 개발 자동화를 주도하고 있습니다.",
  "필요하면 서버와 배포 자동화까지 직접 만듭니다. 영업 담당자 자동매칭, 자체 CMS, QA 봇은 모두 제가 먼저 제안해 만들었습니다.",
];

export const FACTS = [
  { label: "경력", lines: ["주식회사 루멘테라", "2024년 5월 ~ 현재"] },
  { label: "학력", lines: ["한국해양대학교 동아시아학", "2013년 3월 ~ 2021년 2월"] },
  { label: "자격증", lines: ["정보처리기사 (2024년 6월)", "SQLD (2024년 4월)"] },
  { label: "어학", lines: ["영어 OPIc IM1, TOEIC 800", "일본어 기초 회화"] },
];

export const BEYOND_CODE = [
  "개인 쇼핑몰을 운영해 월매출 1,000만 원을 넘겼습니다.",
  "SNS 계정을 팔로워 1만 명이 넘게 키웠습니다.",
  "제약 회사와 금융 회사에서 일한 적이 있습니다.",
];

export const PRINCIPLES = [
  {
    title: "필요한 일은 먼저 제안합니다",
    text: "같은 일이 반복되는 게 보이면 그냥 넘기지 않습니다. QA 봇, 자체 CMS, 배포 알림 모두 먼저 제안하고 직접 만들었습니다.",
  },
  {
    title: "근거를 보고 구조를 정합니다",
    text: "구조가 좋은지는 방법론이 아니라 우리 코드가 정한다고 봅니다. 후보 네 가지를 비교하고 의존성을 하나씩 조사해, 정답으로 통하던 안 대신 하이브리드 구조를 골랐습니다.",
  },
  {
    title: "AI에 안전장치를 붙입니다",
    text: "검증이 자동으로 걸려 있어야 AI가 만든 결과를 과감하게 쓸 수 있습니다. 그래서 테스트를 생성할 때 문법을 검증하고, 실제 데이터는 건드리지 못하게 막았습니다.",
  },
  {
    title: "규칙은 검사 도구와 문서로 남깁니다",
    text: "사람 기억에 맡긴 규칙은 시간이 지나면 무너집니다. 아키텍처 규칙은 검증 도구로, 디자인 시스템 규칙은 문서로 남겼습니다.",
  },
];

/** core 는 주력으로 쓰는 기술 */
export const SKILLS = [
  { title: "언어", core: ["TypeScript", "JavaScript", "HTML", "CSS"], others: ["SQL", "Dart"] },
  {
    title: "프론트엔드",
    core: ["Next.js / React", "SSR / RSC", "Zustand", "TanStack Query", "React Hook Form", "Tailwind CSS"],
    others: ["Emotion", "MUI", "Vite", "Framer Motion"],
  },
  { title: "백엔드", core: [], others: ["Node.js", "NestJS", "Express", "REST API"] },
  { title: "테스트", core: ["Playwright"], others: ["Jest", "Testing Library", "Stagehand"] },
  {
    title: "인프라",
    core: ["GitHub Actions", "Git / GitHub"],
    others: ["AWS", "Docker", "Vercel"],
  },
  { title: "도구", core: ["Claude Code", "Cursor", "Figma", "Slack"], others: ["Notion", "Jira"] },
];
