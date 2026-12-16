import { WORKS, type WorkId } from "@/data/works";

/** 해결한 문제 목록. 이 브라우저에만 저장한다. */
const KEY = "pixel-portfolio-solved-v1";
const EMPTY: readonly WorkId[] = [];

let cache: readonly WorkId[] | null = null;
const listeners = new Set<() => void>();

function read(): readonly WorkId[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(saved)) return EMPTY;
    return WORKS.map((w) => w.id).filter((id) => saved.includes(id));
  } catch {
    return EMPTY;
  }
}

export const progress = {
  get: (): readonly WorkId[] => (cache ??= read()),
  getServer: (): readonly WorkId[] => EMPTY,
  has: (id: WorkId) => progress.get().includes(id),
  solve(id: WorkId) {
    if (progress.has(id)) return;
    cache = [...progress.get(), id];
    try {
      localStorage.setItem(KEY, JSON.stringify(cache));
    } catch {
      // 저장이 막힌 브라우저에서는 이번 방문 동안만 유지한다
    }
    listeners.forEach((l) => l());
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
};
