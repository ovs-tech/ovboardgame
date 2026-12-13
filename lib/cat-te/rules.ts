// Luật cát tê (catte): hàm thuần. 6 vòng, ăn vòng cuối là thắng.
import { hide } from '../cards.ts';
import { DECK, num } from '../cards.ts';

export interface Play { seat: number; card: number; up: boolean }
export type State = {
  hands: number[][];
  turn: number;
  trick: number; // vòng 1..6
  plays: Play[]; // vòng đang đánh
  last: Play[]; // vòng vừa xong, để còn xem
  tung: boolean[]; // đã ăn được vòng nào trong 4 vòng đầu
  dead: boolean[]; // chết tùng
  scores: number[];
  winner: number | null;
  over: boolean;
};

export function deal(count: number, deck: number[] = DECK, first = 0, scores = Array<number>(count).fill(0)): State {
  const hands = Array.from({ length: count }, (_, p) => deck.slice(p * 6, p * 6 + 6).sort((a, b) => a - b));
  const none = hands.map(() => false);
  return { hands, turn: first, trick: 1, plays: [], last: [], tung: none, dead: none, scores, winner: null, over: false };
}

/** Lá ngửa lớn nhất đang đứng đầu vòng. */
export const best = (plays: Play[]) =>
  plays.filter((p) => p.up).reduce<Play | null>((top, p) => (!top || num(p.card) > num(top.card) ? p : top), null);

/** Được đánh ngửa: người mở vòng đánh gì cũng được, người sau phải cùng chất và lớn hơn. */
export function canBeat(s: State, card: number): boolean {
  const top = best(s.plays);
  return !top || ((card & 3) === (top.card & 3) && num(card) > num(top.card));
}

function finish(s: State, winner: number): State {
  // Thua mất 1 điểm, chết tùng mất 2; người thắng ăn hết.
  const loss = s.dead.map((dead, p) => (p === winner ? 0 : dead ? 2 : 1));
  const pot = loss.reduce<number>((a, b) => a + b, 0);
  const scores = s.scores.map((n, p) => (p === winner ? n + pot : n - loss[p]!));
  return { ...s, scores, winner, turn: winner, over: true };
}

/** Đánh một lá: `up` là đè ngửa, không thì úp bỏ. */
export function play(s: State, card: number, up: boolean): State {
  const seat = s.turn;
  if (s.over || !s.hands[seat]!.includes(card)) return s;
  if (up ? !canBeat(s, card) : s.plays.length === 0) return s;
  const hands = s.hands.map((h, p) => (p === seat ? h.filter((c) => c !== card) : h));
  const plays = [...s.plays, { seat, card, up }];
  const count = hands.length;
  if (plays.length < s.dead.filter((d) => !d).length) {
    let next = (seat + 1) % count;
    while (s.dead[next]) next = (next + 1) % count;
    return { ...s, hands, plays, turn: next };
  }
  const by = best(plays)!.seat;
  const state = { ...s, hands, plays: [], last: plays, turn: by };
  if (s.trick === 6) return finish(state, by);
  if (s.trick > 4) return { ...state, trick: s.trick + 1 };
  const tung = s.tung.map((v, p) => v || p === by);
  if (s.trick < 4) return { ...state, tung, trick: s.trick + 1 };
  const after = { ...state, tung, dead: tung.map((v) => !v), trick: 5 };
  return tung.filter(Boolean).length === 1 ? finish(after, by) : after;
}

/** Lá úp bỏ không ai được xem, kể cả sau đó; khoá giả giữ nguyên từ lúc đánh tới hết vòng sau. */
export function view(s: State, seat: number | null): State {
  const veil = (plays: Play[], trick: number) => plays.map((p) => (p.up ? p : { ...p, card: -(trick * 10 + p.seat + 1) }));
  return {
    ...s,
    hands: s.over ? s.hands : s.hands.map((h, p) => (p === seat ? h : hide(h))),
    plays: veil(s.plays, s.trick),
    last: veil(s.last, s.over ? s.trick : s.trick - 1),
  };
}
