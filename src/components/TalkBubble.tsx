"use client";

import { useEffect, useRef, useState } from "react";
import { eventBus, type Talk } from "@/game/EventBus";

/** globals.css 의 .talk-box 폭과 같다 */
const BOX_WIDTH = 466;

/** 넓은 화면에서는 말하는 사람 머리 위, 좁은 화면에서는 조작 버튼 위에 뜬다 */
export default function TalkBubble() {
  const [talk, setTalk] = useState<Talk | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const offs = [
      eventBus.on("talk:show", setTalk),
      eventBus.on("talk:hide", () => setTalk(null)),
      eventBus.on("talk:move", (x, y) => {
        const style = rootRef.current?.style;
        if (!style) return;
        // 화면 밖으로 잘리지 않게 상자만 밀고, 꼬리는 말하는 사람을 가리킨다
        const left = Math.max(12, Math.min(x - 70, window.innerWidth - BOX_WIDTH - 12));
        style.setProperty("--x", `${Math.round(x)}px`);
        style.setProperty("--y", `${Math.round(y)}px`);
        style.setProperty("--box", `${Math.round(left - x)}px`);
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
      {talk?.action && (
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
