"use client";

import { useEffect, useRef, useState } from "react";
import { eventBus, type Talk } from "@/game/EventBus";

/** 넓은 화면에서는 말하는 사람 머리 위, 좁은 화면에서는 조작 버튼 위에 뜬다 */
export default function TalkBubble() {
  const [talk, setTalk] = useState<Talk | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const offs = [
      eventBus.on("talk:show", setTalk),
      eventBus.on("talk:hide", () => setTalk(null)),
      eventBus.on("talk:move", (x, y) => {
        rootRef.current?.style.setProperty("--x", `${Math.round(x)}px`);
        rootRef.current?.style.setProperty("--y", `${Math.round(y)}px`);
      }),
    ];
    return () => offs.forEach((off) => off());
  }, []);

  return (
    <>
      <div ref={rootRef} className="talk" role="status">
        {talk && (
          <div className="talk-box">
            <strong>{talk.speaker}</strong>
            <p>{talk.text}</p>
          </div>
        )}
      </div>
      {talk && (
        <button
          type="button"
          className="px-btn px-btn-yellow talk-action"
          onClick={() => eventBus.emit("input:action")}
        >
          <kbd>SPACE</kbd>
          {talk.action}
        </button>
      )}
    </>
  );
}
