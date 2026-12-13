// Tem và kỷ lục của cả tủ, chỉ nằm trong máy này.
export interface Records {
  plays: Record<string, number>; // số ván đã chơi xong theo game
  fastest?: number; // ván cá ngựa nhanh nhất, tính bằng ms
  kicks?: { name: string; n: number }; // đá nhiều nhất một ván cá ngựa
}

const KEY = 'ovbg.records';

export const addPlay = (r: Records, slug: string): Records => ({ ...r, plays: { ...r.plays, [slug]: (r.plays[slug] ?? 0) + 1 } });

export function addCaNgua(r: Records, ms: number, name: string, n: number): Records {
  const fastest = Math.min(ms, r.fastest ?? Infinity);
  return { ...r, fastest, kicks: n > (r.kicks?.n ?? 0) ? { name, n } : r.kicks };
}

export function readRecords(): Records {
  try {
    return { plays: {}, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return { plays: {} };
  }
}

export const saveRecords = (change: (r: Records) => Records) =>
  localStorage.setItem(KEY, JSON.stringify(change(readRecords())));
