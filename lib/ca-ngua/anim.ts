// Cho ngựa trên màn hình đi từng ô thay vì nhảy thẳng tới đích. Chỉ để hiển thị.
import { GATE, STAIR, YARD } from './rules.ts';

function next(pos: number, to: number): number {
  if (pos === to || to === YARD || to < pos) return to;
  if (pos === YARD) return 0;
  return pos === GATE ? STAIR + 1 : pos + 1;
}

/** Một nhịp hoạt ảnh. Ngựa bị đá chỉ bay về chuồng sau khi ngựa đá đã tới nơi. */
export function stepToward(shown: number[][], target: number[][]): { horses: number[][]; kicked: boolean } | null {
  const walking = shown.some((h, c) => h.some((p, i) => p !== target[c]![i] && target[c]![i] !== YARD));
  let changed = false;
  let kicked = false;
  const horses = shown.map((h, c) =>
    h.map((p, i) => {
      const to = target[c]![i]!;
      if (p === to || (to === YARD && walking)) return p;
      changed = true;
      if (to === YARD) kicked = true;
      return next(p, to);
    }),
  );
  return changed ? { horses, kicked } : null;
}
