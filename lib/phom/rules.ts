// Luật phỏm (tá lả): hàm thuần. A nhỏ nhất, K lớn nhất.
import { hide } from '../cards.ts';
import { DECK, rankOf } from '../cards.ts';
import { subsets } from '../poker.ts';

export type State = {
  hands: number[][]; // gồm cả cây đã ăn
  deck: number[];
  discards: number[][]; // bài rác đã đánh ra của từng người
  eaten: number[][];
  played: number[]; // số lần đã đánh, đủ 4 là hạ bài
  turn: number;
  first: number;
  phase: 'take' | 'discard'; // bốc hoặc ăn rồi mới đánh
  last: number | null; // người vừa đánh, cây của họ còn ăn được
  scores: number[];
  result: { winner: number; u: boolean } | null;
  over: boolean;
};

/** A = 1, ..., K = 13. */
export const value = (card: number) => (rankOf(card) === 11 ? 1 : rankOf(card) === 12 ? 2 : rankOf(card) + 3);
const sorted = (cards: number[]) => [...cards].sort((a, b) => value(a) - value(b) || a - b);

/** Mọi phỏm có trong tay: 3–4 lá cùng số, hoặc từ 3 lá liền nhau cùng chất. */
function melds(hand: number[]): number[][] {
  const out: number[][] = [];
  for (let v = 1; v <= 13; v++) {
    const same = hand.filter((c) => value(c) === v);
    for (const size of [3, 4]) out.push(...subsets(same, size));
  }
  for (let suit = 0; suit < 4; suit++) {
    const line = sorted(hand.filter((c) => (c & 3) === suit));
    for (let i = 0; i < line.length; i++) {
      for (let j = i + 1; j < line.length && value(line[j]!) === value(line[j - 1]!) + 1; j++) {
        if (j - i >= 2) out.push(line.slice(i, j + 1));
      }
    }
  }
  return out;
}

export interface Split { melds: number[][]; loose: number[]; points: number }

/** Cách hạ ít điểm rác nhất (rồi ít lá rác nhất) mà mọi cây đã ăn đều nằm trong phỏm; không có thì null. */
export function split(hand: number[], eaten: number[] = []): Split | null {
  const all = melds(hand);
  let best: Split | null = null as Split | null;
  const search = (from: number, used: number[][], left: number[]) => {
    const points = left.reduce((sum, c) => sum + value(c), 0);
    const better = !best || points < best.points || (points === best.points && left.length < best.loose.length);
    if (better && !left.some((c) => eaten.includes(c))) best = { melds: used, loose: left, points };
    for (let i = from; i < all.length; i++) {
      if (all[i]!.every((c) => left.includes(c))) search(i + 1, [...used, all[i]!], left.filter((c) => !all[i]!.includes(c)));
    }
  };
  search(0, [], hand);
  return best;
}

export function deal(count: number, deck: number[] = DECK, first = 0, scores = Array<number>(count).fill(0)): State {
  let at = 0;
  const hands = Array.from({ length: count }, (_, p) => sorted(deck.slice(at, (at += p === first ? 10 : 9))));
  const empty = hands.map(() => [] as number[]);
  return checkU({
    hands, deck: deck.slice(at), discards: empty, eaten: empty, played: hands.map(() => 0),
    turn: first, first, phase: 'discard', last: null, scores, result: null, over: false,
  });
}

function finish(s: State, winner: number, u: boolean): State {
  // Ù: mỗi người thua 2. Thường: thua 1, móm (không có phỏm nào) thua 2.
  const loss = s.hands.map((h, p) => (p === winner ? 0 : u || !split(h, s.eaten[p])!.melds.length ? 2 : 1));
  const pot = loss.reduce<number>((a, b) => a + b, 0);
  const scores = s.scores.map((n, p) => (p === winner ? n + pot : n - loss[p]!));
  return { ...s, scores, turn: winner, result: { winner, u }, over: true };
}

/** Đủ 10 lá mà chỉ còn tối đa 1 lá rác là ù. */
function checkU(s: State): State {
  const hand = s.hands[s.turn]!;
  const all = melds(hand);
  const fits = (from: number, left: number[]): boolean =>
    (left.length <= 1 && !left.some((c) => s.eaten[s.turn]!.includes(c))) ||
    all.slice(from).some((m, i) => m.every((c) => left.includes(c)) && fits(from + i + 1, left.filter((c) => !m.includes(c))));
  return fits(0, hand) ? finish(s, s.turn, true) : s;
}

function showdown(s: State): State {
  const count = s.hands.length;
  // Bằng điểm thì người đi trước trong vòng thắng; móm xếp sau mọi người có phỏm.
  const order = Array.from({ length: count }, (_, i) => (s.first + i) % count);
  const rank = (p: number) => {
    const best = split(s.hands[p]!, s.eaten[p])!;
    return (best.melds.length ? 0 : 1000) + best.points;
  };
  return finish(s, order.sort((a, b) => rank(a) - rank(b))[0]!, false);
}

function take(s: State, card: number, more: Partial<State>): State {
  const hands = s.hands.map((h, p) => (p === s.turn ? sorted([...h, card]) : h));
  return checkU({ ...s, ...more, hands, phase: 'discard', last: null });
}

export function draw(s: State): State {
  if (s.over || s.phase !== 'take' || !s.deck.length) return s;
  return take(s, s.deck[0]!, { deck: s.deck.slice(1) });
}

/** Cây người trước vừa đánh, nếu ăn được (vẫn giữ được mọi cây đã ăn trong phỏm). */
export function edible(s: State): number | null {
  if (s.over || s.phase !== 'take' || s.last === null) return null;
  const card = s.discards[s.last]!.at(-1)!;
  const best = split([...s.hands[s.turn]!, card], [...s.eaten[s.turn]!, card]);
  return best ? card : null;
}

export function eat(s: State): State {
  const card = edible(s);
  if (card === null) return s;
  const discards = s.discards.map((d, p) => (p === s.last ? d.slice(0, -1) : d));
  const eaten = s.eaten.map((e, p) => (p === s.turn ? [...e, card] : e));
  return take(s, card, { discards, eaten });
}

/** Không được đánh cây làm vỡ phỏm chứa cây đã ăn. */
export const canDiscard = (s: State, card: number) =>
  s.phase === 'discard' && s.hands[s.turn]!.includes(card) &&
  split(s.hands[s.turn]!.filter((c) => c !== card), s.eaten[s.turn]) !== null;

export function discard(s: State, card: number): State {
  if (s.over || !canDiscard(s, card)) return s;
  const seat = s.turn;
  const hands = s.hands.map((h, p) => (p === seat ? h.filter((c) => c !== card) : h));
  const discards = s.discards.map((d, p) => (p === seat ? [...d, card] : d));
  const played = s.played.map((n, p) => (p === seat ? n + 1 : n));
  const next: State = { ...s, hands, discards, played, last: seat, turn: (seat + 1) % hands.length, phase: 'take' };
  return played.every((n) => n >= 4) ? showdown(next) : next;
}

/** Bài rác và cây đã ăn lộ cho cả bàn; bài trên tay và nọc thì không. */
export const view = (s: State, seat: number | null): State => ({
  ...s,
  deck: hide(s.deck),
  hands: s.over ? s.hands : s.hands.map((h, p) => (p === seat ? h : hide(h))),
});
