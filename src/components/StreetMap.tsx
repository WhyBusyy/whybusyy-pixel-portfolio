"use client";

import { useEffect, useRef } from "react";
import { STREET_H, STREET_W } from "@/game/art/layout";
import { drawStreet } from "@/game/art/street";

/** 게임 배경과 같은 그림을 한 번 더 그려 지도로 쓴다 */
export default function StreetMap() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = ref.current?.getContext("2d", { willReadFrequently: false });
    if (ctx) drawStreet(ctx);
  }, []);

  return <canvas ref={ref} width={STREET_W} height={STREET_H} aria-hidden="true" />;
}
