"use client";

import { useEffect, useRef, useState } from "react";
import type Phaser from "phaser";
import { SIGN_FONTS } from "@/game/art/brush";
import { eventBus } from "@/game/EventBus";

export default function PhaserGame() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    let game: Phaser.Game | null = null;
    const offReady = eventBus.on("game:ready", () => setReady(true));

    (async () => {
      // 간판 글자를 캔버스에 그리므로 글꼴이 먼저 있어야 한다
      const [{ default: PhaserMod }, { StreetScene }] = await Promise.all([
        import("phaser"),
        import("@/game/scenes/StreetScene"),
        ...Object.values(SIGN_FONTS).map((font) => document.fonts.load(font, "약국")),
      ]);
      if (!mounted || !containerRef.current) return;

      game = new PhaserMod.Game({
        type: PhaserMod.AUTO,
        parent: containerRef.current,
        width: window.innerWidth,
        height: window.innerHeight,
        pixelArt: true,
        backgroundColor: "#1f1b2e",
        physics: { default: "arcade", arcade: { gravity: { x: 0, y: 0 } } },
        scale: { mode: PhaserMod.Scale.RESIZE },
        scene: [StreetScene],
      });
    })();

    return () => {
      mounted = false;
      offReady();
      game?.destroy(true);
    };
  }, []);

  return (
    <>
      <div ref={containerRef} className="fixed inset-0 overflow-hidden select-none" />
      <div className={`loading ${ready ? "loading-done" : ""}`} aria-hidden={ready}>
        <div className="loading-road">
          <div className="loading-bus">
            <i />
            <i />
          </div>
        </div>
        버스가 오고 있어요
      </div>
    </>
  );
}
