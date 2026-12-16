"use client";

import { useEffect, useRef, useState } from "react";
import { PORTFOLIO_URL, WORKS, type WorkId } from "@/data/works";
import { eventBus } from "@/game/EventBus";

/** 거리에 아직 없는 장소는 기존 포트폴리오의 같은 섹션으로 보낸다 */
const LINKS = [
  { label: "전체 프로젝트", hash: "work" },
  { label: "일하는 방식", hash: "how-i-work" },
  { label: "기술", hash: "skills" },
  { label: "소개", hash: "about" },
  { label: "연락", hash: "contact" },
];

export default function Hud({ solved }: { solved: readonly WorkId[] }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const dotRef = useRef<HTMLSpanElement>(null);

  useEffect(
    () =>
      eventBus.on("player:move", (x, y) => {
        if (!dotRef.current) return;
        dotRef.current.style.left = `${x * 100}%`;
        dotRef.current.style.top = `${y * 100}%`;
      }),
    [],
  );

  const next = WORKS.find((w) => w.built && !solved.includes(w.id)) ?? WORKS[0];

  return (
    <>
      <div className="hud-logo">
        유병규
        <span>PORTFOLIO</span>
      </div>

      <button
        type="button"
        className="px-btn hud-menu-toggle"
        aria-expanded={menuOpen}
        aria-controls="hud-menu"
        onClick={() => setMenuOpen((v) => !v)}
      >
        메뉴
      </button>

      <nav id="hud-menu" aria-label="바로 가기" className="hud-menu" data-open={menuOpen}>
        <button
          type="button"
          className="px-btn px-btn-blue"
          onClick={(e) => {
            e.currentTarget.blur();
            setMenuOpen(false);
            eventBus.emit("player:warp", next.id);
          }}
        >
          대표 작업
        </button>
        {LINKS.map((l) => (
          <a
            key={l.hash}
            className="px-btn"
            href={`${PORTFOLIO_URL}/#${l.hash}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {l.label}
          </a>
        ))}
      </nav>

      <div className="hud-map">
        <div className="hud-map-street" aria-hidden="true">
          <span className="hud-map-shop" style={{ left: "24%", width: "27%", background: "#1d8f5a" }} />
          <span className="hud-map-shop" style={{ left: "53%", width: "28%", background: "#2563eb" }} />
          <span ref={dotRef} className="hud-map-dot" />
        </div>
        <p>
          해결한 문제 {solved.length} / {WORKS.length}
        </p>
      </div>
    </>
  );
}
