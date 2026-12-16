"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { Target } from "@/data/panels";
import { eventBus } from "@/game/EventBus";
import PhaserGame from "@/game/PhaserGame";
import { progress } from "@/game/progress";
import Hud from "@/components/Hud";
import Panel from "@/components/panels";
import TalkBubble from "@/components/TalkBubble";
import TitleScreen from "@/components/TitleScreen";
import VirtualJoystick from "@/components/VirtualJoystick";

export default function PixelPortfolio() {
  const [started, setStarted] = useState(false);
  const [target, setTarget] = useState<Target | null>(null);
  const solved = useSyncExternalStore(progress.subscribe, progress.get, progress.getServer);
  const panelOpen = target !== null;
  const close = () => setTarget(null);

  useEffect(() => eventBus.on("panel:open", setTarget), []);
  useEffect(() => eventBus.emit("panel:change", panelOpen), [panelOpen]);

  return (
    <>
      <PhaserGame />
      {started ? (
        <>
          <Hud solved={solved} />
          {!panelOpen && <VirtualJoystick />}
        </>
      ) : (
        <TitleScreen
          onStart={() => {
            setStarted(true);
            eventBus.emit("game:start");
          }}
        />
      )}
      <TalkBubble />
      {target && (
        <Panel
          key={target.panel}
          target={target}
          solved={solved}
          onOpen={setTarget}
          onWarp={(next) => {
            close();
            // 창이 닫혀 게임이 풀린 다음에 이동한다
            setTimeout(() => eventBus.emit("player:warp", next));
          }}
          onSolve={(id) => {
            close();
            setTimeout(() => eventBus.emit("work:solve", id));
          }}
          onClose={close}
        />
      )}
    </>
  );
}
