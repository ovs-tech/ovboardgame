// Thắp đèn: đoán trước mình ăn mấy nước, ăn đúng thì đèn sáng. 7 đêm, đêm n chia n lá.
import { tr } from '../i18n';
import { hide } from '../cards.ts';
export const SUITS = [
  { name: tr('Đỏ'), color: '#f0898a' },
  { name: tr('Vàng'), color: '#f5d372' },
  { name: tr('Xanh'), color: '#8fc4ee' },
  { name: tr('Lục'), color: '#9bd8a4' },
];
export const NIGHTS = 7;
export const suitOf = (c: number) => Math.floor(c / 13);
export const rankOf = (c: number) => (c % 13) + 1;

export type State = {
  hands: number[][];
  trump: number; // lá lật làm đèn chủ
  bids: (number | null)[];
  won: number[];
  trick: { card: number; by: number }[];
  last: { card: number; by: number }[]; // nước vừa xong
  night: number;
  scores: number[];
  dealer: number;
  turn: number;
  winners: number[];
  over: boolean;
};

type Shuffle = <T>(list: T[]) => T[];

function start(s: State, shuffle: Shuffle): State {
  const n = s.scores.length;
  const deck = shuffle(Array.from({ length: 52 }, (_, i) => i));
  return {
    ...s,
    hands: s.scores.map((_, p) => deck.slice(p * s.night, (p + 1) * s.night).sort((a, b) => a - b)),
    trump: deck[n * s.night]!,
    bids: Array(n).fill(null), won: Array(n).fill(0), trick: [], turn: (s.dealer + 1) % n,
  };
}

export function deal(count: number, shuffle: Shuffle): State {
  return start({
    hands: [], trump: 0, bids: [], won: [], trick: [], last: [], night: 1, scores: Array(count).fill(0),
    dealer: count - 1, turn: 0, winners: [], over: false,
  }, shuffle);
}

export const bidding = (s: State) => s.bids.includes(null);

/** Người đoán cuối không được làm tổng bằng đúng số nước, để luôn có người trật. */
export function canBid(s: State, n: number): boolean {
  if (s.over || !bidding(s) || !Number.isInteger(n) || n < 0 || n > s.night) return false;
  const others = s.bids.reduce<number>((a, b) => a + (b ?? 0), 0);
  return s.turn !== s.dealer || others + n !== s.night;
}

export function bid(s: State, n: number): State {
  if (!canBid(s, n)) return s;
  return { ...s, bids: s.bids.map((b, p) => (p === s.turn ? n : b)), turn: (s.turn + 1) % s.scores.length };
}

export function canPlay(s: State, card: number): boolean {
  const hand = s.hands[s.turn]!;
  if (s.over || bidding(s) || !hand.includes(card)) return false;
  const lead = s.trick[0];
  return !lead || suitOf(card) === suitOf(lead.card) || !hand.some((c) => suitOf(c) === suitOf(lead.card));
}

export function winnerOf(trick: { card: number; by: number }[], trump: number): number {
  const value = (c: number) => (suitOf(c) === suitOf(trump) ? 100 : suitOf(c) === suitOf(trick[0]!.card) ? 50 : 0) + rankOf(c);
  return trick.reduce((best, t) => (value(t.card) > value(best.card) ? t : best)).by;
}

export function play(s: State, shuffle: Shuffle, card: number): State {
  if (!canPlay(s, card)) return s;
  const n = s.scores.length;
  const hands = s.hands.map((h, p) => (p === s.turn ? h.filter((c) => c !== card) : h));
  const trick = [...s.trick, { card, by: s.turn }];
  if (trick.length < n) return { ...s, hands, trick, turn: (s.turn + 1) % n };
  const best = winnerOf(trick, s.trump);
  const won = s.won.map((w, p) => w + (p === best ? 1 : 0));
  const next: State = { ...s, hands, won, trick: [], last: trick, turn: best };
  if (hands.some((h) => h.length)) return next;
  // Đúng số đã đoán: 10 + 2 mỗi nước. Trật: trừ 2 mỗi nước lệch.
  const scores = s.scores.map((x, p) => x + (won[p] === s.bids[p] ? 10 + 2 * won[p]! : -2 * Math.abs(won[p]! - s.bids[p]!)));
  if (s.night < NIGHTS) return start({ ...next, scores, night: s.night + 1, dealer: (s.dealer + 1) % n }, shuffle);
  const top = Math.max(...scores);
  return { ...next, scores, over: true, winners: scores.flatMap((v, p) => (v === top ? [p] : [])) };
}

/** Bài người khác bị che. */
export const view = (s: State, seat: number | null): State =>
  s.over ? s : { ...s, hands: s.hands.map((h, p) => (p === seat ? h : hide(h))) };
