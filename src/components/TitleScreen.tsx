"use client";

import { PORTFOLIO_URL } from "@/data/works";

export default function TitleScreen({ onStart }: { onStart: () => void }) {
  return (
    <main className="title">
      <div className="title-center">
        <h1>유병규</h1>
        <p>문제를 먼저 찾아, 실제로 쓰이는 해결책을 만듭니다.</p>
        <button type="button" className="px-btn px-btn-blue title-start" onClick={onStart}>
          골목 둘러보기
        </button>
      </div>
      <div className="title-skip">
        <span>시간이 없으신가요?</span>
        <a className="px-btn" href={PORTFOLIO_URL}>
          한 페이지로 보기
        </a>
      </div>
    </main>
  );
}
