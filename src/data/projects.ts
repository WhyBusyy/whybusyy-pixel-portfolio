import { PORTFOLIO_URL } from "@/data/works";

/** 회사 프로젝트 전체. slug 가 있으면 기존 포트폴리오에 상세 글이 있다 */
export const TRACKS: { label: string; items: { title: string; period: string; slug?: string }[] }[] = [
  {
    label: "프론트엔드 성능·아키텍처",
    items: [
      { title: "프론트엔드 성능 최적화", period: "2025년 상반기 · 2026년 10월", slug: "performance-optimization" },
      { title: "디자인 시스템 구현 및 전면 적용", period: "2026년 3월 · 10월", slug: "design-system" },
      { title: "프론트엔드 아키텍처 마이그레이션", period: "2026년 4월", slug: "vsa-migration" },
      { title: "WYSIWYG 에디터 마이그레이션", period: "2026년 3월 · 7월", slug: "editor-migration" },
    ],
  },
  {
    label: "제품 개발",
    items: [
      { title: "B2B 직거래 플랫폼", period: "2024년 하반기 ~ 현재" },
      { title: "영업 담당자 자동매칭", period: "2025년 8월 ~ 2026년 3월", slug: "vendor-matching" },
      { title: "자체 CMS 구축", period: "2026년 1월 · 10월", slug: "cms-development" },
      { title: "제휴 카드결제 서비스 연동 화면", period: "2026년 10월" },
      { title: "웨비나 라이브 스트리밍 페이지", period: "2026년 2월", slug: "webinar-live" },
      { title: "대형 제약사 신규 서비스 제안 페이지", period: "2026년 1월" },
    ],
  },
  {
    label: "자동화",
    items: [
      { title: "QA 자동화 봇", period: "2026년 3월 ~ 현재", slug: "qa-automation-bot" },
      { title: "티켓별 테스트 환경 자동화", period: "2026년 7월", slug: "test-environment" },
      { title: "B2B 상품 분류 자동화", period: "2026년 8월 ~ 10월" },
      { title: "사내 회의 알림 봇", period: "2026년 5월 · 10월", slug: "meeting-notifier-bot" },
      { title: "배포 알림·기록 자동화", period: "2026년 5월", slug: "dx-automation" },
      { title: "브랜치 동기화 자동화 CI", period: "2026년 6월" },
    ],
  },
];

export const projectUrl = (slug: string) => `${PORTFOLIO_URL}/projects/${slug}`;
