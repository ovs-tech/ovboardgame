// Luật xì lát (xì dách): hàm thuần. Một nhà cái, không đặt tiền, chỉ tính điểm thắng thua.
import { hide } from '../cards.ts';
import { DECK, rankOf } from '../cards.ts';

export type State = {
  hands: number[][];
  deck: number[];
  turn: number;
  dealer: number;
  scores: number[];
  over: boolean; // xong ván, chờ chia ván mới
};

const ACE = 11;
const value = (card: number) => (rankOf(card) === ACE ? 1 : rankOf(card) === 12 ? 2 : Math.min(rankOf(card) + 3, 10));

/** Điểm tốt nhất: hai lá thì xì tính 10/11, ba lá 1/10/11, từ bốn lá chỉ tính 1. */
export function points(hand: number[]): number {
  const low = hand.reduce((sum, c) => sum + value(c), 0);
  if (hand.length > 3) return low;
  const aces = hand.filter((c) => rankOf(c) === ACE).length;
  const bumps = hand.length === 2 ? [9, 10] : [0, 9, 10];
  let totals = [low];
  for (let i = 0; i < aces; i++) totals = totals.flatMap((t) => [t, ...bumps.map((b) => t + b)]);
  const fit = totals.filter((t) => t <= 21);
  return fit.length ? Math.max(...fit) : low;
}

/** [bậc, điểm]: xì bàng 4, xì dách 3, ngũ linh 2, thường 1, quắc 0. */
export function rank(hand: number[]): [number, number] {
  const aces = hand.filter((c) => rankOf(c) === ACE).length;
  if (hand.length === 2 && aces === 2) return [4, 0];
  if (hand.length === 2 && aces === 1 && hand.some((c) => value(c) === 10)) return [3, 0];
  const p = points(hand);
  if (p > 21) return [0, 0];
  return hand.length === 5 ? [2, p] : [1, p];
}

/** 1: tay a thắng tay b, -1: thua, 0: hoà. */
export function compare(a: number[], b: number[]): number {
  const [ta, pa] = rank(a);
  const [tb, pb] = rank(b);
  return Math.sign(ta - tb || pa - pb);
}

export const minimum = (s: State) => (s.turn === s.dealer ? 15 : 16);
const done = (hand: number[]) => hand.length === 5 || points(hand) >= 21 || rank(hand)[0] >= 3;

function settle(s: State): State {
  const scores = [...s.scores];
  s.hands.forEach((hand, p) => {
    if (p === s.dealer) return;
    const result = compare(hand, s.hands[s.dealer]!);
    scores[p]! += result;
    scores[s.dealer]! -= result;
  });
  return { ...s, scores, turn: s.dealer, over: true };
}

/** Đưa lượt cho ghế `turn`, máy tự bỏ qua người không còn gì để quyết định. */
function give(s: State, turn: number): State {
  if (!done(s.hands[turn]!)) return { ...s, turn };
  return pass(s, turn);
}
/** `seat` xong lượt; nhà cái đi sau cùng nên cái xong là tính điểm. */
const pass = (s: State, seat: number): State => (seat === s.dealer ? settle(s) : give(s, (seat + 1) % s.hands.length));

export function deal(count: number, deck: number[] = DECK, dealer = 0, scores = Array<number>(count).fill(0)): State {
  const hands = Array.from({ length: count }, (_, p) => deck.slice(p * 2, p * 2 + 2));
  const s: State = { hands, deck: deck.slice(count * 2), turn: dealer, dealer, scores, over: false };
  // Cái có xì bàng/xì dách thì lật bài luôn.
  return rank(hands[dealer]!)[0] >= 3 ? settle(s) : give(s, (dealer + 1) % count);
}

export function hit(s: State): State {
  const hand = s.hands[s.turn]!;
  if (s.over || done(hand)) return s;
  const hands = s.hands.map((h, p) => (p === s.turn ? [...h, s.deck[0]!] : h));
  const next = { ...s, hands, deck: s.deck.slice(1) };
  return done(hands[s.turn]!) ? pass(next, s.turn) : next;
}

export function stand(s: State): State {
  if (s.over || points(s.hands[s.turn]!) < minimum(s)) return s;
  return pass(s, s.turn);
}

export const view = (s: State, seat: number | null): State => ({
  ...s,
  deck: hide(s.deck),
  hands: s.over ? s.hands : s.hands.map((h, p) => (p === seat ? h : hide(h))),
});
