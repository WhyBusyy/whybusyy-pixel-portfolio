"use client";

import { PORTFOLIO_URL } from "@/data/works";

export default function TitleScreen({ onStart }: { onStart: () => void }) {
  return (
    <main className="title">
      <p className="title-role">
        React · Next.js · TypeScript
        <br />
        프로덕트 엔지니어(프론트엔드) 포트폴리오
      </p>
      <div className="title-center">
        <h1>
          유병규
          <span>PORTFOLIO</span>
        </h1>
        <button type="button" className="px-btn px-btn-red title-play" onClick={onStart}>
          PLAY
        </button>
      </div>
      <div className="title-skip">
        <span>둘러볼 시간이 없으신가요?</span>
        <a className="px-btn px-btn-blue" href={PORTFOLIO_URL}>
          한 페이지로 보기
        </a>
      </div>
    </main>
  );
}
