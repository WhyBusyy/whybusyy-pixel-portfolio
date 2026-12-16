import { byLatest } from "@/data/period";

/** 문제를 풀 수 있는 작업. 문구와 숫자는 portfolio.whybusyy.com 에 공개된 내용만 줄여 쓴다. */
export const PORTFOLIO_URL = "https://portfolio.whybusyy.com";

export type WorkId =
  | "matching"
  | "cms"
  | "qa"
  | "editor"
  | "design"
  | "architecture"
  | "deploy"
  | "meeting"
  | "speed"
  | "webinar"
  | "catalog"
  | "testenv";

export interface Work {
  id: WorkId;
  place: string;
  /** 대표 작업. 메뉴에서 먼저 안내한다 */
  featured?: boolean;
  /** 문제를 직접 찾아 제안한 일 */
  proposed?: boolean;
  title: string;
  period: string;
  /** 기존 포트폴리오 상세 페이지 slug. 상세 글이 없으면 비워 둔다 */
  slug?: string;
  problem: string;
  decision: string;
  result: string;
  metrics: { value: string; label: string }[];
}

const ALL: Work[] = [
  {
    id: "matching",
    featured: true,
    proposed: true,
    place: "약국",
    title: "영업 담당자 자동매칭",
    period: "2025년 8월 ~ 2026년 3월",
    slug: "vendor-matching",
    problem:
      "거래신청이 들어올 때마다 벤더사 관리자가 담당 영업사원을 직접 확인해 배정했습니다. 승인이 지연되면서 거래가 성사되지 않거나 약국이 신청을 취소하는 일이 발생했습니다.",
    decision:
      "벤더마다 담당 지역 분류가 10여 개에서 3,000여 개까지 달라, 담당 지역을 먼저 표준화했습니다. 정확히 일치하지 않는 값만 유사도 매칭으로 처리했습니다.",
    result:
      "담당자 배정이 늦어 밀리던 신규 계약이 이제 90% 이상 자동으로 배정됩니다.",
    metrics: [
      { value: "90%+", label: "자동매칭 성공률" },
      { value: "158,000줄 → 0", label: "정적 JSON 제거" },
      { value: "1주일", label: "DB 마이그레이션 ~ QA" },
    ],
  },
  {
    id: "cms",
    featured: true,
    proposed: true,
    place: "콘텐츠 인쇄소",
    title: "자체 CMS 구축",
    period: "2026년 1월 · 10월",
    slug: "cms-development",
    problem:
      "벤더사별 커스텀 대응으로 하드코딩이 많아, 콘텐츠를 수정할 때마다 개발자가 코드를 고치고 배포해야 했습니다.",
    decision:
      "외부 Headless CMS를 도입하는 대신, 기존 서버·DB·인증·스토리지를 활용해 필요한 기능만 직접 구현했습니다.",
    result:
      "운영팀이 직접 콘텐츠를 수정하고 배포합니다. 개발 요청은 3일 1회에서 2주 1회로 줄었고, 이후 약관과 광고까지 관리 범위를 확장했습니다.",
    metrics: [
      { value: "80%+", label: "콘텐츠 개발 요청 감소" },
      { value: "1개월", label: "설계부터 운영까지" },
      { value: "100%", label: "풀스택 단독 개발" },
    ],
  },
  {
    id: "qa",
    featured: true,
    proposed: true,
    place: "QA 검문소",
    title: "QA 자동화 봇",
    period: "2026년 3월 ~ 현재",
    slug: "qa-automation-bot",
    problem:
      "릴리스마다 역할별 주요 기능을 사람이 직접 확인했습니다. 담당자마다 확인 범위가 달라 놓친 버그가 운영 환경까지 배포됐습니다.",
    decision:
      "AI가 생성한 테스트는 참고용으로 분리하고, 고정 테스트만 PR Gate로 적용했습니다.",
    result:
      "PR마다 Smoke·Unit·E2E 테스트가 자동으로 실행되며 팀의 PR Gate로 정착했습니다. 이후 CI의 Integration 단계 실행 시간도 약 63% 단축했습니다.",
    metrics: [
      { value: "3계층", label: "PR마다 자동 실행" },
      { value: "상시 실행", label: "팀의 PR Gate로 사용 중" },
      { value: "read-only", label: "AI 생성 테스트의 데이터 변조 차단" },
    ],
  },
  {
    id: "editor",
    featured: true,
    proposed: true,
    place: "에디터 창고",
    title: "WYSIWYG 에디터 마이그레이션",
    period: "2026년 3월 · 7월",
    slug: "editor-migration",
    problem:
      "앱 규모에 비해 빌드가 유난히 느렸습니다. 원인을 추적해 보니 에디터 패키지 하나가 약 2.5GB를 차지하고 있었습니다.",
    decision:
      "완제품 에디터 대신 Headless 에디터를 선택하고 툴바를 직접 구현했습니다. 초기 개발 비용이 더 들더라도 장기적으로 유지보수가 쉬운 방식이라고 판단했습니다.",
    result:
      "에디터 의존성은 3MB로, 운영 배포 시간은 절반으로 줄었습니다. 구현한 에디터는 npm 패키지로 공개했습니다.",
    metrics: [
      { value: "2.5GB → 3MB", label: "에디터 의존성" },
      { value: "12분 → 6분", label: "운영 배포 시간" },
      { value: "npm", label: "tiptap-editor-kit 공개" },
    ],
  },
  {
    id: "design",
    proposed: true,
    place: "페인트 가게",
    title: "디자인 시스템 구현 및 전면 적용",
    period: "2026년 3월 ~ 10월",
    slug: "design-system",
    problem:
      "담당자 변경과 디자인 리뉴얼이 겹치면서 페이지와 컴포넌트마다 적용된 스타일 기준이 달랐습니다.",
    decision:
      "디자인 측이 정의한 토큰 체계를 CSS 변수와 Tailwind로 구현하고, 화면마다 따로 마크업한 요소를 공용 컴포넌트로 대체했습니다.",
    result:
      "전체 페이지에 같은 기준을 적용하고 정합 규칙을 문서화했습니다. 이후 여러 앱에서 함께 사용하는 공용 라이브러리로 분리했습니다.",
    metrics: [
      { value: "전체 페이지", label: "공용 컴포넌트 적용" },
      { value: "토큰 전환", label: "팔레트 직접 참조 제거" },
      { value: "규칙 문서화", label: "UI 수정 기준 마련" },
    ],
  },
  {
    id: "architecture",
    place: "건축 사무소",
    title: "프론트엔드 아키텍처 마이그레이션",
    period: "2026년 4월",
    slug: "vsa-migration",
    problem:
      "기능이 늘면서 관련 코드가 여러 폴더로 흩어져, 변경의 영향 범위를 예측하기 어려웠습니다.",
    decision:
      "후보 네 가지를 비교하고 코드의 의존성을 전수조사했습니다. 널리 권장되는 구조가 우리 코드에는 맞지 않아 하이브리드 구조를 선택했습니다.",
    result:
      "수백 개 파일을 단계적으로 옮기면서 라우트 테스트를 모두 통과했습니다. 새 규칙은 모든 PR에서 자동으로 검사합니다.",
    metrics: [
      { value: "4안 비교", label: "의존성 전수조사 후 결정" },
      { value: "7개 규칙", label: "모든 PR에서 자동 검사" },
      { value: "27 / 27", label: "라우트 테스트 통과" },
    ],
  },
  {
    id: "deploy",
    place: "우체국",
    proposed: true,
    title: "배포 알림·기록 자동화",
    period: "2026년 5월",
    slug: "dx-automation",
    problem:
      "하루에도 여러 번 배포되지만, 무엇이 왜 배포됐는지 파악하기 어려웠습니다.",
    decision:
      "처음 만든 이메일 알림은 본문이 길어 가독성이 떨어졌습니다. 변경 내용을 티켓별로 묶어 Slack으로 보내는 Composite Action으로 다시 구현했습니다.",
    result:
      "여러 서비스에 같은 알림을 적용했고, 배포 기록은 Notion에 자동으로 남습니다.",
    metrics: [
      { value: "티켓별 정리", label: "배포마다 Slack 발송" },
      { value: "자동 기록", label: "배포 이력을 Notion에 저장" },
      { value: "설정 한 줄", label: "신규 서비스 적용" },
    ],
  },
  {
    id: "meeting",
    place: "시계탑",
    proposed: true,
    title: "사내 회의 알림 봇",
    period: "2026년 5월 · 10월",
    slug: "meeting-notifier-bot",
    problem:
      "회의 공지가 많아 당일 참석할 회의를 놓치거나 늦는 경우가 있었습니다. 회의 일정은 노션 DB에서 관리했지만 접근 권한이 없었습니다.",
    decision:
      "Slack에 올라오는 회의 메시지를 분석해 알림 기능을 우선 구현했습니다. 실용성을 인정받아 권한을 받은 뒤, 노션 DB를 직접 조회하는 방식으로 전환했습니다.",
    result:
      "회의 10분 전과 시작 시각에 참여자에게 알리고, 일정 변경과 취소도 자동으로 감지합니다. 이후 Slack에서 회의를 등록·수정·삭제하는 기능도 추가했습니다.",
    metrics: [
      { value: "우선 구현", label: "Slack 메시지 활용" },
      { value: "노션 DB 연동", label: "일정 변경·취소 자동 감지" },
      { value: "등록·수정·삭제", label: "Slack에서 회의 관리" },
    ],
  },
  {
    id: "speed",
    place: "정비소",
    title: "프론트엔드 성능 최적화",
    period: "2025년 상반기 · 2026년 10월",
    slug: "performance-optimization",
    problem:
      "초기 로딩이 느렸고, 인터랙션이 수 초간 멈출 만큼 메인스레드 블로킹이 심했습니다.",
    decision:
      "코드 스플리팅과 이미지 최적화를 적용하고, 메모이제이션과 상태 구조 개선으로 불필요한 리렌더링을 줄였습니다.",
    result:
      "데스크톱 실측 기준 FCP 0.6초, TBT 10ms 수준입니다. 이후 GIF를 애니메이션 WebP로 자동 변환해 이미지 용량을 약 83% 줄였습니다.",
    metrics: [
      { value: "0.6초", label: "초기 콘텐츠 렌더 (FCP)" },
      { value: "10ms", label: "메인스레드 블로킹 (TBT)" },
      { value: "단독", label: "전 과정 수행" },
    ],
  },
  {
    id: "webinar",
    place: "동네 극장",
    title: "웨비나 라이브 스트리밍 페이지",
    period: "2026년 2월",
    slug: "webinar-live",
    problem:
      "제약사 웨비나를 약국이 서비스 안에서 바로 시청할 수 있어야 했고, 신청자와 시청 인원도 확인할 수 있어야 했습니다.",
    decision:
      "외부 스트리밍 플레이어를 연동하고, 관련 코드를 라우트 폴더에 모으는 Route Colocation 구조를 처음 적용했습니다.",
    result:
      "사전예약과 라이브 시청, 참여 현황 확인 기능을 제공합니다. 이때 적용한 구조는 전체 아키텍처 마이그레이션의 근거가 됐습니다.",
    metrics: [
      { value: "라이브", label: "서비스 안에서 시청" },
      { value: "사전예약", label: "신청과 참여 현황 확인" },
      { value: "구조 실증", label: "아키텍처 마이그레이션 근거" },
    ],
  },
  {
    id: "catalog",
    place: "약재상",
    title: "B2B 상품 분류 자동화",
    period: "2026년 8월 ~ 10월",
    problem:
      "상품이 늘어날수록 분류 작업에 드는 시간도 함께 늘어났습니다. 의약품이라 데이터를 이해하지 못하면 자동화하기도 어려웠습니다.",
    decision:
      "의약품 데이터를 먼저 분석했습니다. 그 결과를 바탕으로 자동으로 처리할 상품과 사람이 확인할 상품을 구분했습니다.",
    result:
      "신규 상품의 88%를 자동으로 분류했고, 자동 분류한 결과를 다시 수정한 사례는 없었습니다.",
    metrics: [
      { value: "88%", label: "신규 상품 자동 분류" },
      { value: "0건", label: "자동 분류 후 재수정" },
      { value: "역할 구분", label: "확인이 필요한 상품만 사람이" },
    ],
  },
  {
    id: "testenv",
    proposed: true,
    place: "연습실",
    title: "티켓별 테스트 환경 자동화",
    period: "2026년 7월",
    slug: "test-environment",
    problem:
      "개발자마다 맡은 기능이 많고 서로 영향을 주는 변경이 잦았지만, 테스트 환경은 하나뿐이었습니다. 여러 작업이 섞여 QA를 원활하게 진행하기 어려웠습니다.",
    decision:
      "작업별로 분리된 환경이 필요하다고 판단해, 티켓별 전용 환경의 생성과 종료를 자동화했습니다.",
    result:
      "누구나 버튼 하나로 약 5분 만에 전용 환경을 만들 수 있습니다. 데이터 준비 시간을 약 63% 단축했고, 비용은 기존의 약 3분의 1 수준으로 줄었습니다.",
    metrics: [
      { value: "약 5분", label: "전용 환경 생성" },
      { value: "약 63%", label: "데이터 준비 시간 단축" },
      { value: "약 1/3", label: "테스트 환경 비용" },
    ],
  },
];

/** 대표 작업이 먼저 오고, 나머지는 최근에 작업한 순서 */
export const WORKS: Work[] = [
  ...ALL.filter((w) => w.featured),
  ...ALL.filter((w) => !w.featured).sort(byLatest),
];

export const isWorkId = (id: string | undefined): id is WorkId =>
  WORKS.some((w) => w.id === id);

/** 아직 안 푼 문제. 대표 작업이 먼저 온다 */
export const nextWork = (solved: readonly WorkId[]) => {
  const left = WORKS.filter((w) => !solved.includes(w.id));
  return left.find((w) => w.featured) ?? left[0] ?? WORKS[0];
};
