// Luật bài cào 3 lá: hàm thuần. Không đặt tiền, ai cao nhất được 1 điểm.
import { DECK, rankOf } from '../cards.ts';

export type State = {
  hands: number[][];
  shown: boolean[]; // ai đã lật bài
  scores: number[];
  turn: number; // luôn 0: không có lượt, ai lật trước cũng được
  over: boolean;
};

const face = (card: number) => rankOf(card) >= 8 && rankOf(card) <= 10; // J Q K
const value = (card: number) => (rankOf(card) === 11 ? 1 : rankOf(card) === 12 ? 2 : Math.min(rankOf(card) + 3, 10));

/** Số nút 0..9; ba tây là 10, lớn nhất. */
export const points = (hand: number[]) => (hand.every(face) ? 10 : hand.reduce((sum, c) => sum + value(c), 0) % 10);

export function winners(hands: number[][]): number[] {
  const best = Math.max(...hands.map(points));
  return hands.flatMap((h, p) => (points(h) === best ? [p] : []));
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
