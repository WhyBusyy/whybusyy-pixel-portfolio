# whybusyy-pixel-portfolio

> 서울 골목을 걸어 다니며 보는 픽셀 아트 포트폴리오. [peteroravec.com](https://peteroravec.com)에서 영감을 받았습니다.

## 컨셉

마을버스를 타고 서울 골목에 내립니다. 사람들이 겪는 문제를 풀면 동네 모습이 바뀝니다.
대표 작업마다 장소가 하나씩 있습니다. 글은 기존 포트폴리오([portfolio.whybusyy.com](https://portfolio.whybusyy.com))에 공개한 내용만 줄여 쓰고, 두 사이트를 함께 운영합니다.

## Stack

- **Next.js 16** (App Router · Turbopack)
- **React 19** · **TypeScript**
- **Phaser 4** — 2D 게임 엔진
- **Tailwind v4** — DOM UI 오버레이

## 컨트롤

| 입력 | 동작 |
| :--- | :--- |
| `← ↑ → ↓` / `WASD` | 걷기 |
| `SPACE` | 가까운 사람과 대화 |
| `ESC` | 정보 창 닫기 |
| 위쪽 메뉴 · 지도 | 그 장소로 순간이동 |
| 조이스틱 · 노란 버튼 (터치 기기) | 걷기 · 대화 |

## 장소

| 장소 | 내용 | 문제를 풀면 |
| :--- | :--- | :--- |
| 약국 | 영업 담당자 자동매칭 | 줄이 흩어지고 손님마다 담당자가 옵니다 |
| 콘텐츠 인쇄소 | 자체 CMS 구축 | 운영팀이 낡은 벽보를 직접 바꿔 붙입니다 |
| 에디터 창고 | WYSIWYG 에디터 마이그레이션 | 2.5GB 상자 더미가 3MB 상자 하나로 줄어듭니다 |
| QA 검문소 | QA 자동화 봇 | 로봇이 검사를 맡고 차단기가 열립니다 |
| 오락실 | 사이드 프로젝트 7개 | |
| 오픈소스 게시판 | 병합된 기여 2건 | |
| 카페 도토리 | 소개 · 일하는 방식 · 기술 · 연락 | |

## 개발

```bash
npm install
npm run dev    # http://localhost:3000
npm run build
```

## 배포

Vercel 자동 배포: GitHub 연결 후 `main` 브랜치 push마다 배포.

## 디렉토리

```
src/
├── app/                       # 메타데이터, 전역 스타일, 공유 이미지
├── components/                # 게임 위에 얹는 화면 (첫 화면, 메뉴, 말풍선, 조이스틱)
│   └── panels/                # 장소별 정보 창과 지도
├── data/                      # 화면에 나오는 글과 링크
└── game/
    ├── PhaserGame.tsx         # Phaser 동적 로드
    ├── EventBus.ts            # Phaser ↔ React 통신
    ├── progress.ts            # 해결한 문제 저장 (localStorage)
    ├── art/                   # 거리 · 소품 · 캐릭터를 코드로 그림
    └── scenes/
        ├── StreetScene.ts     # 배치, 이동, 대화, 순간이동
        └── stories.ts         # 문제 네 개의 해결 전후 장면
```

## 글꼴

[Galmuri](https://github.com/quiple/galmuri) (SIL OFL 1.1). `public/fonts` 파일은 쓰는 글자만 남긴 것입니다.
간판에 새 글자를 쓰면 Galmuri7 · 9 · 11 Bold 파일에 그 글자를 추가해야 합니다.

## License

MIT
