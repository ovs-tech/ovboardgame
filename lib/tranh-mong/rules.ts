// Tranh mộng: người kể ra một câu cho lá tranh của mình, người khác chọn tranh đánh lạc hướng rồi cả bàn đoán.
import { hide } from '../cards.ts';
export const CARD_COUNT = 90;
export const HAND = 6;
export const GOAL = 30;

export type Phase = 'ke' | 'gop' | 'doan' | 'mo';
export type State = {
  hands: number[][];
  deck: number[];
  discard: number[];
  teller: number;
  clue: string;
  phase: Phase;
  table: { card: number; by: number }[];
  votes: (number | null)[]; // lá mỗi người chọn
  scores: number[];
  gained: number[];
  turn: number; // người đang cầm máy
  winners: number[];
  over: boolean;
};

type Shuffle = <T>(list: T[]) => T[];

export function deal(count: number, shuffle: Shuffle): State {
  const deck = shuffle(Array.from({ length: CARD_COUNT }, (_, i) => i));
  return {
    hands: Array.from({ length: count }, (_, p) => deck.slice(p * HAND, (p + 1) * HAND)),
    deck: deck.slice(count * HAND), discard: [], teller: 0, clue: '', phase: 'ke', table: [],
    votes: Array(count).fill(null), scores: Array(count).fill(0), gained: Array(count).fill(0),
    turn: 0, winners: [], over: false,
  };
}

/** Ba người thì mỗi người (trừ người kể) góp 2 tranh cho đủ nhiễu. */
export const quota = (s: State) => (s.hands.length === 3 ? 2 : 1);
const next = (s: State, from: number) => (from + 1) % s.hands.length;

export function tell(s: State, card: number, clue: string): State {
  if (s.over || s.phase !== 'ke' || !s.hands[s.teller]!.includes(card) || !clue.trim()) return s;
  return {
    ...s, clue: clue.trim(), phase: 'gop', turn: next(s, s.teller), table: [{ card, by: s.teller }],
    hands: s.hands.map((h, p) => (p === s.teller ? h.filter((c) => c !== card) : h)),
  };
}

export function offer(s: State, shuffle: Shuffle, card: number): State {
  if (s.over || s.phase !== 'gop' || !s.hands[s.turn]!.includes(card)) return s;
  const table = [...s.table, { card, by: s.turn }];
  const hands = s.hands.map((h, p) => (p === s.turn ? h.filter((c) => c !== card) : h));
  if (table.filter((t) => t.by === s.turn).length < quota(s)) return { ...s, table, hands };
  const after = next(s, s.turn);
  if (after !== s.teller) return { ...s, table, hands, turn: after };
  return { ...s, hands, table: shuffle(table), phase: 'doan', turn: next(s, s.teller) };
}

export function vote(s: State, card: number): State {
  const entry = s.table.find((t) => t.card === card);
  if (s.over || s.phase !== 'doan' || !entry || entry.by === s.turn) return s;
  const votes = s.votes.map((v, p) => (p === s.turn ? card : v));
  const after = next(s, s.turn);
  if (after !== s.teller) return { ...s, votes, turn: after };
  return score({ ...s, votes });
}

function score(s: State): State {
  const right = s.table.find((t) => t.by === s.teller)!.card;
  const guessers = s.hands.map((_, p) => p).filter((p) => p !== s.teller);
  const found = guessers.filter((p) => s.votes[p] === right);
  const gained = s.hands.map(() => 0);
  // Ai cũng đúng hoặc không ai đúng: người kể trắng tay, người khác được 2.
  if (!found.length || found.length === guessers.length) for (const p of guessers) gained[p]! += 2;
  else for (const p of [s.teller, ...found]) gained[p]! += 3;
  // Mỗi phiếu lừa được: +1, tối đa 3.
  for (const p of guessers) {
    const fooled = s.table.filter((t) => t.by === p).reduce((n, t) => n + guessers.filter((q) => s.votes[q] === t.card).length, 0);
    gained[p]! += Math.min(3, fooled);
  }
  const scores = s.scores.map((x, p) => x + gained[p]!);
  const best = Math.max(...scores);
  const over = best >= GOAL;
  return { ...s, scores, gained, phase: 'mo', turn: s.teller, over, winners: over ? scores.flatMap((x, p) => (x === best ? [p] : [])) : [] };
}

/** Bù bài, chuyển người kể. */
export function proceed(s: State, shuffle: Shuffle): State {
  if (s.over || s.phase !== 'mo') return s;
  let deck = [...s.deck];
  let discard = [...s.discard, ...s.table.map((t) => t.card)];
  const hands = s.hands.map((h) => {
    const out = [...h];
    while (out.length < HAND) {
      if (!deck.length) {
        deck = shuffle(discard);
        discard = [];
      }
      if (!deck.length) break;
      out.push(deck.shift()!);
    }
    return out;
  });
  const teller = next(s, s.teller);
  return { ...s, hands, deck, discard, teller, turn: teller, clue: '', phase: 'ke', table: [], votes: s.votes.map(() => null), gained: s.gained.map(() => 0) };
}

/** Trước khi lật: chỉ biết lá mình góp và phiếu của mình; đang góp thì chưa thấy tranh của người khác. */
export function view(s: State, seat: number | null): State {
  const shared = { ...s, deck: hide(s.deck), discard: hide(s.discard), hands: s.hands.map((h, p) => (p === seat ? h : hide(h))) };
  if (s.phase === 'mo') return shared;
  return {
    ...shared,
    table: s.table.map((t, i) => (t.by === seat ? t : { by: -1, card: s.phase === 'gop' ? -1 - i : t.card })),
    votes: s.votes.map((v, p) => (p === seat || v === null ? v : -1)),
  };
}
