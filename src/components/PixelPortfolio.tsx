"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { WorkId } from "@/data/works";
import { eventBus } from "@/game/EventBus";
import PhaserGame from "@/game/PhaserGame";
import { progress } from "@/game/progress";
import Hud from "@/components/Hud";
import TalkBubble from "@/components/TalkBubble";
import TitleScreen from "@/components/TitleScreen";
import VirtualJoystick from "@/components/VirtualJoystick";
import WorkPanel from "@/components/WorkPanel";

export default function PixelPortfolio() {
  const [started, setStarted] = useState(false);
  const [workId, setWorkId] = useState<WorkId | null>(null);
  const solved = useSyncExternalStore(progress.subscribe, progress.get, progress.getServer);
  const panelOpen = workId !== null;

  useEffect(() => eventBus.on("panel:open", setWorkId), []);
  useEffect(() => eventBus.emit("panel:change", panelOpen), [panelOpen]);

  return (
    <>
      <PhaserGame />
      {started ? (
        <>
          <Hud solved={solved} />
          <TalkBubble />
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
      {workId && (
        <WorkPanel
          workId={workId}
          solved={solved}
          onSelect={setWorkId}
          onSolve={(id) => {
            setWorkId(null);
            eventBus.emit("work:solve", id);
          }}
          onClose={() => setWorkId(null)}
        />
      )}
    </>
  );
}
