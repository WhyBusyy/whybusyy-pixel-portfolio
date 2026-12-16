const NOW = Number.MAX_SAFE_INTEGER;

/**
 * "2026년 5월 · 10월", "2025년 8월 ~ 2026년 3월", "2026년 3월 - 현재" 같은 기간에서
 * 시작과 마지막 시점을 개월 수로 읽는다. 상반기는 1~6월, 하반기는 7~12월로 본다.
 */
function parsePeriod(period: string) {
  const points: { from: number; to: number }[] = [];
  let year = 0;
  for (const [token] of period.matchAll(/\d{4}(?=년)|\d{1,2}(?=월)|상반기|하반기|현재/g)) {
    if (token.length === 4) {
      year = Number(token) * 12;
    } else if (token === "현재") {
      points.push({ from: NOW, to: NOW });
    } else if (token === "상반기") {
      points.push({ from: year + 1, to: year + 6 });
    } else if (token === "하반기") {
      points.push({ from: year + 7, to: year + 12 });
    } else {
      points.push({ from: year + Number(token), to: year + Number(token) });
    }
  }
  return { start: points[0]?.from ?? 0, end: points.at(-1)?.to ?? 0 };
}

/** 최근에 작업한 순서. 마지막 시점이 같으면 늦게 시작한 것이 먼저 온다 */
export function byLatest(a: { period: string }, b: { period: string }) {
  const [x, y] = [parsePeriod(a.period), parsePeriod(b.period)];
  return y.end - x.end || y.start - x.start;
}
