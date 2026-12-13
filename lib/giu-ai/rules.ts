// Giữ ải: hai bên điều quân giành 7 cửa ải, mỗi bên 3 lá một ải.
import { hide } from '../cards.ts';
export const ARMS = ['#d64545', '#3d7ec9', '#2f9e56', '#b7791f', '#7a4a86', '#27737a'];
export const PASSES = 7;
/** Lá = binh chủng (0..5) × 9 sức mạnh (1..9). */
export const armOf = (c: number) => Math.floor(c / 9);
export const power = (c: number) => (c % 9) + 1;

export type State = {
  hands: number[][];
  deck: number[];
  sides: number[][][]; // [ải][bên] = lá đã đặt
  owner: (number | null)[];
  first: (number | null)[]; // bên đủ 3 lá trước ở mỗi ải
  turn: number;
  winner: number | null;
  over: boolean;
};

type Shuffle = <T>(list: T[]) => T[];

export function deal(shuffle: Shuffle): State {
  const deck = shuffle(Array.from({ length: 54 }, (_, i) => i));
  return {
    hands: [deck.slice(0, 6), deck.slice(6, 12)], deck: deck.slice(12),
    sides: Array.from({ length: PASSES }, () => [[], []]),
    owner: Array(PASSES).fill(null), first: Array(PASSES).fill(null),
    turn: 0, winner: null, over: false,
  };
}

/** Thế trận 3 lá: đồng chủng liên tiếp > ba lá bằng nhau > đồng chủng > liên tiếp > thường; cùng thế so tổng. */
export function strength(cards: number[]): number {
  const nums = cards.map(power).sort((a, b) => a - b);
  const flush = cards.every((c) => armOf(c) === armOf(cards[0]!));
  const run = nums[2]! - nums[1]! === 1 && nums[1]! - nums[0]! === 1;
  const triple = nums[0] === nums[2];
  const rank = flush && run ? 4 : triple ? 3 : flush ? 2 : run ? 1 : 0;
  return rank * 100 + nums[0]! + nums[1]! + nums[2]!;
}

export const open = (s: State, at: number) => s.owner[at] === null && s.sides[at]![s.turn]!.length < 3;

export function play(s: State, card: number, at: number): State {
  const me = s.turn;
  if (s.over || !s.hands[me]!.includes(card) || !s.sides[at] || !open(s, at)) return s;
  const sides = s.sides.map((pair, i) => (i === at ? pair.map((x, p) => (p === me ? [...x, card] : x)) : pair));
  const mine = sides[at]![me]!;
  const theirs = sides[at]![1 - me]!;
  const first = [...s.first];
  const owner = [...s.owner];
  if (mine.length === 3) {
    if (theirs.length < 3) first[at] = me;
    else {
      const a = strength(mine);
      const b = strength(theirs);
      // Bằng nhau thì bên bày xong trước giữ ải.
      owner[at] = a > b ? me : a < b ? 1 - me : first[at]!;
    }
  }
  const [drawn, ...deck] = s.deck;
  const hands = s.hands.map((h, p) => (p === me ? [...h.filter((c) => c !== card), ...(drawn === undefined ? [] : [drawn])] : h));
  const next: State = { ...s, sides, owner, first, hands, deck };

  const held = (p: number) => owner.filter((o) => o === p).length;
  const streak = (p: number) => owner.some((_, i) => [0, 1, 2].every((k) => owner[i + k] === p));
  const won = [me, 1 - me].find((p) => held(p) >= 4 || streak(p));
  if (won !== undefined) return { ...next, over: true, winner: won };
  const can = (p: number) => next.hands[p]!.length > 0 && sides.some((pair, i) => owner[i] === null && pair[p]!.length < 3);
  if (can(1 - me)) return { ...next, turn: 1 - me };
  if (can(me)) return next;
  const winner = held(0) === held(1) ? null : held(0) > held(1) ? 0 : 1;
  return { ...next, over: true, winner };
}

/** Bài đối thủ và nọc bị che. */
export const view = (s: State, seat: number | null): State =>
  s.over ? s : { ...s, deck: hide(s.deck), hands: s.hands.map((h, p) => (p === seat ? h : hide(h))) };
