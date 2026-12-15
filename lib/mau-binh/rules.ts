// Luật mậu binh: hàm thuần. 13 lá xếp theo thứ tự [chi 3 (3 lá), chi 2 (5 lá), chi 1 (5 lá)].
import { hide } from '../cards.ts';
import { DECK } from '../cards.ts';
import { compareKeys, evaluate } from '../poker.ts';

export type State = {
  hands: number[][];
  done: (number[] | null)[]; // bài đã binh của từng người
  points: number[]; // điểm ván này
  scores: number[];
  turn: number; // luôn 0: binh cùng lúc
  over: boolean;
};

/** [chi 1, chi 2, chi 3]. */
export const chis = (arranged: number[]) => [arranged.slice(8), arranged.slice(3, 8), arranged.slice(0, 3)] as const;

/** Binh lủng: chi trên lớn hơn chi dưới. */
export function valid(arranged: number[]): boolean {
  const [a, b, c] = chis(arranged).map(evaluate);
  return compareKeys(a!, b!) >= 0 && compareKeys(b!, c!) >= 0;
}

/** Điểm a ăn của b: mỗi chi 1 điểm, thắng cả 3 chi thì gấp đôi. */
export function duel(a: number[], b: number[]): number {
  const theirs = chis(b).map(evaluate);
  const total = chis(a).reduce((sum, chi, i) => sum + compareKeys(evaluate(chi), theirs[i]!), 0);
  return Math.abs(total) === 3 ? total * 2 : total;
}

export function deal(count: number, deck: number[] = DECK, scores = Array<number>(count).fill(0)): State {
  const hands = Array.from({ length: count }, (_, p) => deck.slice(p * 13, p * 13 + 13).sort((a, b) => a - b));
  return { hands, done: hands.map(() => null), points: hands.map(() => 0), scores, turn: 0, over: false };
}

export function arrange(s: State, seat: number, cards: number[]): State {
  const hand = s.hands[seat];
  if (s.over || !hand || s.done[seat] || cards.length !== 13) return s;
  if (new Set(cards).size !== 13 || !cards.every((c) => hand.includes(c)) || !valid(cards)) return s;
  const done = s.done.map((d, p) => (p === seat ? cards : d));
  if (done.some((d) => !d)) return { ...s, done };
  const points = done.map((mine, p) => done.reduce((sum, other, q) => sum + (p === q ? 0 : duel(mine!, other!)), 0));
  return { ...s, done, points, scores: s.scores.map((n, p) => n + points[p]!), over: true };
}

export const view = (s: State, seat: number | null): State => s.over ? s : {
  ...s,
  hands: s.hands.map((h, p) => (p === seat ? h : hide(h))),
  done: s.done.map((d, p) => (d && p !== seat ? hide(d) : d)),
};
