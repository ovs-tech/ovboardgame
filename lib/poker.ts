// So bộ bài kiểu xì tố (dùng cho mậu binh, xì tố): 3 lá hoặc 5 lá.
import { tr } from './i18n';
import { num } from './cards.ts';

export const HANDS = [tr('Mậu thầu'), tr('Đôi'), tr('Thú'), tr('Sám'), tr('Sảnh'), tr('Thùng'), tr('Cù lũ'), tr('Tứ quý'), tr('Thùng phá sảnh')];

/** Khoá so bài: [loại, ...số từ quan trọng nhất]. Sảnh và thùng chỉ tính khi đủ 5 lá. */
export function evaluate(cards: number[]): number[] {
  const counts = new Map<number, number>();
  for (const c of cards) counts.set(num(c), (counts.get(num(c)) ?? 0) + 1);
  const groups = [...counts].sort((a, b) => b[1] - a[1] || b[0] - a[0]);
  const ranks = groups.map((g) => g[0]);
  const [first, second] = [groups[0]?.[1] ?? 0, groups[1]?.[1] ?? 0];
  const five = cards.length === 5;
  const flush = five && cards.every((c) => (c & 3) === (cards[0]! & 3));
  const wheel = ranks.join() === '14,5,4,3,2';
  const straight = five && groups.length === 5 && (ranks[0]! - ranks[4]! === 4 || wheel);
  // A-2-3-4-5 là sảnh lớn nhì, chỉ sau 10-J-Q-K-A.
  const high = wheel ? [13.5] : ranks;
  if (straight && flush) return [8, ...high];
  if (first === 4) return [7, ...ranks];
  if (first === 3 && second === 2) return [6, ...ranks];
  if (flush) return [5, ...ranks];
  if (straight) return [4, ...high];
  if (first === 3) return [3, ...ranks];
  if (first === 2 && second === 2) return [2, ...ranks];
  if (first === 2) return [1, ...ranks];
  return [0, ...ranks];
}

/** > 0: a lớn hơn b. */
export function compareKeys(a: number[], b: number[]): number {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const d = (a[i] ?? 0) - (b[i] ?? 0);
    if (d) return Math.sign(d);
  }
  return 0;
}

export function subsets<T>(items: T[], size: number): T[][] {
  if (size === 0) return [[]];
  return items.flatMap((item, i) => subsets(items.slice(i + 1), size - 1).map((rest) => [item, ...rest]));
}
