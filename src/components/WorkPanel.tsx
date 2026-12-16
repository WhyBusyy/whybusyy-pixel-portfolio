"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { WORKS, getWork, workUrl, type WorkId } from "@/data/works";

interface Props {
  workId: WorkId;
  solved: readonly WorkId[];
  onSelect: (id: WorkId) => void;
  onSolve: (id: WorkId) => void;
  onClose: () => void;
}

export default function WorkPanel({ workId, solved, onSelect, onSolve, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const work = getWork(workId);
  const steps = [
    { label: "문제", text: work.problem, kind: "problem" },
    { label: "판단", text: work.decision, kind: "decision" },
    { label: "결과", text: work.result, kind: "result" },
  ];

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="panel"
      aria-labelledby="panel-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="panel-box">
        <header className="panel-head">
          <Image src="/face.png" alt="" width={76} height={76} unoptimized className="panel-face" />
          <div>
            <h2 id="panel-title">{work.title}</h2>
            <p>
              {work.place} · {work.period} · 직접 기획
            </p>
          </div>
          <button type="button" className="px-btn px-btn-red" onClick={onClose}>
            닫기
          </button>
        </header>

        <div className="panel-body">
          <nav aria-label="대표 작업" className="panel-tabs">
            {WORKS.map((w) => (
              <button
                key={w.id}
                type="button"
                aria-current={w.id === workId}
                onClick={() => onSelect(w.id)}
              >
                {w.place}
                {solved.includes(w.id) && <span>해결</span>}
              </button>
            ))}
          </nav>

          <div className="panel-content">
            {steps.map((s) => (
              <section key={s.label}>
                <h3 data-kind={s.kind}>{s.label}</h3>
                <p>{s.text}</p>
              </section>
            ))}
            <dl>
              {work.metrics.map((m) => (
                <div key={m.label}>
                  <dt>{m.label}</dt>
                  <dd>{m.value}</dd>
                </div>
              ))}
            </dl>
            <div className="panel-actions">
              {work.built && !solved.includes(work.id) && (
                <button
                  type="button"
                  className="px-btn px-btn-blue"
                  onClick={() => onSolve(work.id)}
                >
                  해결하기
                </button>
              )}
              <a className="px-btn" href={workUrl(work)} target="_blank" rel="noopener noreferrer">
                전체 과정 읽기
              </a>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
