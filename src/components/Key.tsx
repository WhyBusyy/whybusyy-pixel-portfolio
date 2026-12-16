import type { ReactNode } from "react";

/** 키보드 키 모양 */
export default function Key({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <kbd className="key" data-wide={wide}>
      {children}
    </kbd>
  );
}
