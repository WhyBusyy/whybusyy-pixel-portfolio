"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface Tab {
  id: string;
  label: string;
  badge?: string;
}

interface Props {
  title: string;
  subtitle?: string;
  color?: "green" | "blue" | "pink" | "brown" | "ink";
  face?: ReactNode;
  tabs?: Tab[];
  tab?: string;
  onSelect?: (id: string) => void;
  onClose: () => void;
  children: ReactNode;
  actions?: ReactNode;
  /** 탭을 위로 올리고 창을 넓혀 그림을 크게 보여 준다 */
  gallery?: boolean;
}

/** 정보 창 틀. ESC 와 바깥 누르기는 dialog 가 처리한다 */
export default function PanelShell({
  title,
  subtitle,
  color = "green",
  face,
  tabs,
  tab,
  onSelect,
  onClose,
  children,
  actions,
  gallery = false,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  useEffect(() => {
    contentRef.current?.scrollTo(0, 0);
    dialogRef.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [tab]);

  return (
    <dialog
      ref={dialogRef}
      className="panel"
      data-gallery={gallery}
      aria-labelledby="panel-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="panel-box" data-tabs={!!tabs}>
        <header className="panel-head" data-color={color}>
          {face}
          <div>
            <h2 id="panel-title">{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button type="button" className="px-btn px-btn-red" onClick={onClose}>
            닫기
          </button>
        </header>
        {tabs && (
          <nav aria-label="목록" className="panel-tabs">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-current={t.id === tab}
                onClick={() => onSelect?.(t.id)}
              >
                {t.label}
                {t.badge && <span>{t.badge}</span>}
              </button>
            ))}
          </nav>
        )}
        <div ref={contentRef} className="panel-content">
          {children}
        </div>
        {actions && <div className="panel-actions">{actions}</div>}
      </div>
    </dialog>
  );
}

export function OutLink({ href, children }: { href: string; children: ReactNode }) {
  const external = href.startsWith("http");
  return (
    <a
      className="px-btn"
      href={href}
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
    >
      {children}
    </a>
  );
}
