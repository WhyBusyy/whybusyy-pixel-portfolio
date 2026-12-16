"use client";

import { useEffect, useRef, useState } from "react";
import { eventBus } from "@/game/EventBus";

const RADIUS = 46;

/** 터치 기기에서만 보인다 (globals.css 의 pointer: coarse) */
export default function VirtualJoystick() {
  const [stick, setStick] = useState({ x: 0, y: 0 });
  const pointerId = useRef<number | null>(null);

  // 정보 창이 열려 조이스틱이 사라질 때 주인공이 계속 걷지 않게 한다
  useEffect(() => () => eventBus.emit("input:joystick", { x: 0, y: 0 }), []);

  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerId.current !== e.pointerId) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - rect.left - rect.width / 2;
    const dy = e.clientY - rect.top - rect.height / 2;
    const scale = Math.min(1, RADIUS / Math.max(1, Math.hypot(dx, dy)));
    const next = { x: dx * scale, y: dy * scale };
    setStick(next);
    eventBus.emit("input:joystick", { x: next.x / RADIUS, y: next.y / RADIUS });
  };

  const release = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerId.current !== e.pointerId) return;
    pointerId.current = null;
    setStick({ x: 0, y: 0 });
    eventBus.emit("input:joystick", { x: 0, y: 0 });
  };

  return (
    <div
      className="joystick"
      aria-hidden="true"
      onPointerDown={(e) => {
        pointerId.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e);
      }}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <span style={{ transform: `translate(${stick.x}px, ${stick.y}px)` }} />
    </div>
  );
}
