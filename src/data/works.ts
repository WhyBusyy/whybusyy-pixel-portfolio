/** 대표 작업 4개. 문구와 숫자는 portfolio.whybusyy.com 에 공개된 내용만 줄여 쓴다. */
export const PORTFOLIO_URL = "https://portfolio.whybusyy.com";

export type WorkId = "matching" | "cms" | "qa" | "editor";

export interface Work {
  id: WorkId;
  place: string;
  title: string;
  period: string;
  /** 기존 포트폴리오 상세 페이지 slug */
  slug: string;
  problem: string;
  decision: string;
  result: string;
  metrics: { value: string; label: string }[];
  /** 거리에 장소가 지어져 문제를 풀 수 있는지 */
  built: boolean;
}

export const WORKS: Work[] = [
  {
    id: "matching",
    place: "약국",
    title: "영업 담당자 자동매칭",
    period: "2025년 8월 ~ 2026년 3월",
    slug: "vendor-matching",
    problem:
      "거래신청이 들어올 때마다 벤더사 관리자가 담당 영업사원을 직접 찾아 배정했습니다. 승인이 늦어지는 사이 거래가 무산되거나 약국이 신청을 취소하기도 했습니다.",
    decision:
      "담당 지역을 나누는 방식이 벤더마다 달라 적게는 10여 개, 많게는 3,000여 개였습니다. 그래서 지역 구분부터 표준화하고, 정확히 맞지 않는 값만 유사도 매칭으로 넘겼습니다.",
    result: "담당자 배정이 늦어 신규 계약이 밀리곤 했지만, 이제 90% 이상은 담당자가 자동으로 정해집니다.",
    metrics: [
      { value: "90%+", label: "자동매칭 성공률" },
      { value: "158,000줄 → 0", label: "정적 JSON 제거" },
      { value: "1주일", label: "DB 마이그레이션 ~ QA" },
    ],
    built: true,
  },
  {
    id: "cms",
    place: "콘텐츠 인쇄소",
    title: "자체 CMS 구축",
    period: "2026년 1월",
    slug: "cms-development",
    problem:
      "벤더사마다 맞춰 주다 보니 하드코딩이 많았습니다. 콘텐츠를 바꿀 때마다 개발자가 코드를 고쳐 배포해야 했습니다.",
    decision:
      "외부 Headless CMS를 들이는 대신, 이미 쓰던 서버·DB·인증·스토리지 위에 꼭 필요한 기능만 가볍게 만들었습니다.",
    result:
      "이제 운영팀이 콘텐츠를 직접 고치고 배포합니다. 3일에 한 번꼴로 오던 콘텐츠 개발 요청은 2주에 한 번으로 줄었습니다.",
    metrics: [
      { value: "80%+", label: "콘텐츠 개발 요청 감소" },
      { value: "1개월", label: "설계부터 운영까지" },
      { value: "100%", label: "풀스택 단독 개발" },
    ],
    built: false,
  },
  {
    id: "qa",
    place: "QA 검문소",
    title: "QA 자동화 봇",
    period: "2026년 3월 - 현재",
    slug: "qa-automation-bot",
    problem:
      "릴리스마다 사람이 역할별 주요 화면을 직접 눌러 보며 확인했습니다. 담당자마다 확인하는 범위가 달라, 놓친 버그가 운영 환경까지 넘어갔습니다.",
    decision:
      "AI가 만든 테스트는 참고용으로 따로 두고, PR을 통과시키는 기준(PR Gate)은 고정 테스트로만 세웠습니다.",
    result:
      "PR을 올리면 Smoke·Unit·E2E 테스트가 자동으로 돕니다. 팀의 PR Gate로 자리 잡아 지금도 계속 쓰고 있습니다.",
    metrics: [
      { value: "3계층", label: "PR마다 자동 실행" },
      { value: "상시 실행", label: "팀의 PR Gate로 사용 중" },
      { value: "read-only", label: "AI 테스트는 데이터 수정 불가" },
    ],
    built: false,
  },
  {
    id: "editor",
    place: "에디터 창고",
    title: "WYSIWYG 에디터 마이그레이션",
    period: "2026년 3월 · 7월",
    slug: "editor-migration",
    problem:
      "앱 규모에 비해 빌드가 유난히 느렸습니다. 원인을 추적해 보니 에디터 패키지 하나가 약 2.5GB를 차지하고 있었습니다.",
    decision:
      "완제품 대신 Headless 에디터를 고르고 툴바는 직접 만들었습니다. 처음에 품이 더 들더라도 오래 유지보수하기 가벼운 쪽을 택했습니다.",
    result:
      "에디터 의존성은 3MB로, 운영 배포 시간은 절반으로 줄었습니다. 이때 만든 에디터는 npm 패키지로 공개했습니다.",
    metrics: [
      { value: "2.5GB → 3MB", label: "에디터 의존성" },
      { value: "12분 → 6분", label: "운영 배포 시간" },
      { value: "npm", label: "tiptap-editor-kit 공개" },
    ],
    built: false,
  },
];

export const workUrl = (work: Work) => `${PORTFOLIO_URL}/projects/${work.slug}`;

export const getWork = (id: WorkId) => {
  const work = WORKS.find((w) => w.id === id);
  if (!work) throw new Error(`없는 작업: ${id}`);
  return work;
};
