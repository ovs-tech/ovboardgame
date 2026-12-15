// Bài 3 lá (bài cào, liêng): sáp > liêng > ba tây > nút.
import { tr } from './i18n';
import { num } from './cards.ts';

/** [loại, số]: sáp 3, liêng 2, ba tây 1, thường 0 (kèm số nút). */
export function three(hand: number[]): [number, number] {
  const n = hand.map(num).sort((a, b) => a - b);
  if (n[0] === n[2]) return [3, n[0]!];
  if (n.join() === '2,3,14') return [2, 3]; // A-2-3 là liêng nhỏ nhất
  if (n[1] === n[0]! + 1 && n[2] === n[1]! + 1) return [2, n[2]!];
  if (n.every((v) => v >= 11 && v <= 13)) return [1, 0];
  return [0, n.reduce((sum, v) => sum + (v === 14 ? 1 : Math.min(v, 10)), 0) % 10];
}

export const threeName = (hand: number[]) => {
  const [type, value] = three(hand);
  return type === 3 ? tr('Sáp') : type === 2 ? tr('Liêng') : type === 1 ? tr('Ba tây') : tr('{0} nút', value);
};
