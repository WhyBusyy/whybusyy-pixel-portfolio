"use client";

import { useEffect, useRef, useState } from "react";
import StreetMap from "@/components/StreetMap";
import type { Target } from "@/data/panels";
import { SIDE_PROJECTS } from "@/data/side";
import { WORKS, type WorkId } from "@/data/works";
import { eventBus } from "@/game/EventBus";

export default function Hud({ solved }: { solved: readonly WorkId[] }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [walked, setWalked] = useState(false);
  const dotRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const offs = [
      eventBus.on("player:move", (x, y) => {
        if (!dotRef.current) return;
        dotRef.current.style.left = `${x * 100}%`;
        dotRef.current.style.top = `${y * 100}%`;
      }),
      eventBus.on("player:first-step", () => setWalked(true)),
    ];
    return () => offs.forEach((off) => off());
  }, []);

  // 아직 안 푼 문제부터 안내한다
  const next = WORKS.find((w) => !solved.includes(w.id)) ?? WORKS[0];
  const menu: { label: string; target: Target }[] = [
    { label: "대표 작업", target: { panel: "work", tab: next.id } },
    { label: "전체 프로젝트", target: { panel: "projects" } },
    { label: "사이드 프로젝트", target: { panel: "side", tab: SIDE_PROJECTS[0].id } },
    { label: "기술", target: { panel: "about", tab: "skills" } },
    { label: "소개", target: { panel: "about", tab: "intro" } },
    { label: "연락", target: { panel: "about", tab: "contact" } },
  ];
  const tools: { label: string; target: Target }[] = [
    { label: "지도", target: { panel: "map" } },
    { label: "만든 방법", target: { panel: "making" } },
  ];

  const button = (item: (typeof menu)[number]) => (
    <button
      key={item.label}
      type="button"
      className="px-btn"
      onClick={(e) => {
        // 포커스가 남으면 스페이스바가 대화 대신 이 버튼을 다시 누른다
        e.currentTarget.blur();
        setMenuOpen(false);
        eventBus.emit("player:warp", item.target);
      }}
    >
      {item.label}
    </button>
  );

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

      <div id="hud-menu" className="hud-menus" data-open={menuOpen}>
        <nav aria-label="바로 가기" className="hud-menu">
          {menu.map(button)}
        </nav>
        <nav aria-label="도구" className="hud-tools">
          {tools.map(button)}
        </nav>
      </div>

      <div className="hud-map">
        <div className="hud-map-street">
          <StreetMap />
          <span ref={dotRef} className="hud-map-dot" />
        </div>
        <p>
          해결한 문제 {solved.length} / {WORKS.length}
        </p>
      </div>

      {!walked && (
        <p className="hud-hint">
          <span className="hint-keys">방향키나 WASD로 걸어 보세요</span>
          <span className="hint-touch">왼쪽 조이스틱으로 걸어 보세요</span>
        </p>
      )}
    </>
  );
}
