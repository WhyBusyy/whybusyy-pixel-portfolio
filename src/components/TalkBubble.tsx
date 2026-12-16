"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Key from "@/components/Key";
import { eventBus, type Talk } from "@/game/EventBus";

/** 넓은 화면에서는 말하는 사람 머리 위, 좁은 화면에서는 조작 버튼 위에 뜬다 */
export default function TalkBubble() {
  const [talk, setTalk] = useState<Talk | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const offs = [
      eventBus.on("talk:show", setTalk),
      eventBus.on("talk:hide", () => setTalk(null)),
      eventBus.on("talk:move", (x, y) => {
        const style = rootRef.current?.style;
        if (!style) return;
        // 화면 밖으로 잘리지 않게 상자만 밀고, 꼬리는 말하는 사람을 가리킨다
        const width = boxRef.current?.offsetWidth ?? 0;
        const left = Math.max(12, Math.min(x - Math.min(70, width / 2), window.innerWidth - width - 12));
        style.setProperty("--x", `${Math.round(x)}px`);
        style.setProperty("--y", `${Math.round(y)}px`);
        style.setProperty("--box", `${Math.round(left - x)}px`);
      }),
    ];
    return () => offs.forEach((off) => off());
  }, []);

  // 줄이 바뀐 글은 상자가 최대 너비로 남으므로, 실제 글자 폭에 맞춰 줄인다
  useLayoutEffect(() => {
    const text = textRef.current;
    if (!text) return;
    text.style.width = "";
    const range = document.createRange();
    range.selectNodeContents(text);
    text.style.width = `${Math.ceil(range.getBoundingClientRect().width) + 1}px`;
  }, [talk]);

  return (
    <>
      <div ref={rootRef} className="talk" role="status">
        {talk && (
          <div ref={boxRef} className="talk-box">
            <strong>{talk.speaker}</strong>
            <p ref={textRef}>{talk.text}</p>
          </div>
        )}
      </div>
      {talk?.action && (
        <button
          type="button"
          className="px-btn px-btn-yellow talk-action"
          onClick={() => eventBus.emit("input:action")}
        >
          <Key wide>SPACE</Key>
          {talk.action}
        </button>
      )}
    </>
  );
}
