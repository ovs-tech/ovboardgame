// Luật bài cào 3 lá: hàm thuần. Không đặt tiền, ai cao nhất được 1 điểm.
import { hide } from '../cards.ts';
import { DECK } from '../cards.ts';
import { compareKeys } from '../poker.ts';
import { three } from '../three.ts';

export type State = {
  hands: number[][];
  shown: boolean[]; // ai đã lật bài
  scores: number[];
  turn: number; // luôn 0: không có lượt, ai lật trước cũng được
  over: boolean;
};

export function winners(hands: number[][]): number[] {
  const keys = hands.map(three);
  const best = [...keys].sort(compareKeys).at(-1)!;
  return keys.flatMap((k, p) => (compareKeys(k, best) === 0 ? [p] : []));
}

export function deal(count: number, deck: number[] = DECK, scores = Array<number>(count).fill(0)): State {
  const hands = Array.from({ length: count }, (_, p) => deck.slice(p * 3, p * 3 + 3));
  return { hands, shown: hands.map(() => false), scores, turn: 0, over: false };
}

export function reveal(s: State, seat: number): State {
  if (s.over || s.shown[seat] !== false) return s;
  const shown = s.shown.map((v, p) => v || p === seat);
  if (!shown.every(Boolean)) return { ...s, shown };
  const best = winners(s.hands);
  return { ...s, shown, over: true, scores: s.scores.map((n, p) => (best.includes(p) ? n + 1 : n)) };
}

export const view = (s: State, seat: number | null): State =>
  s.over ? s : { ...s, hands: s.hands.map((h, p) => (p === seat || s.shown[p] ? h : hide(h))) };
