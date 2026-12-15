import { tr } from '../i18n';
import { who as seatName } from '../names';
// Mật thám: đoán dãy thẻ kín của đối phương. Thẻ xếp tăng dần, cùng số thì đen đứng trước trắng.
export const numberOf = (c: number) => c >> 1;
export const isWhite = (c: number) => c % 2 === 1;

export interface Tile { card: number; shown: boolean }
export type State = {
  hands: Tile[][];
  deck: number[];
  drawn: number | null; // thẻ vừa rút, chưa cắm vào hàng
  hit: boolean; // đã đoán trúng trong lượt, được thôi
  log: string;
  turn: number;
  winner: number | null;
  over: boolean;
};

type Shuffle = <T>(list: T[]) => T[];
const insert = (hand: Tile[], tile: Tile) => [...hand, tile].sort((a, b) => a.card - b.card);
export const alive = (s: State, p: number) => s.hands[p]!.some((t) => !t.shown);

export function deal(count: number, shuffle: Shuffle): State {
  const deck = shuffle(Array.from({ length: 24 }, (_, i) => i));
  const n = count === 2 ? 4 : 3;
  const hands = Array.from({ length: count }, (_, p) =>
    deck.slice(p * n, (p + 1) * n).sort((a, b) => a - b).map((card) => ({ card, shown: false })));
  const rest = deck.slice(count * n);
  return { hands, deck: rest.slice(1), drawn: rest[0]!, hit: false, log: '', turn: 0, winner: null, over: false };
}

/** Cắm thẻ vừa rút rồi chuyển người, người sau rút thẻ mới. */
function pass(s: State, shown: boolean): State {
  const hands = s.drawn === null ? s.hands : s.hands.map((h, p) => (p === s.turn ? insert(h, { card: s.drawn!, shown }) : h));
  const after = { ...s, hands };
  let turn = s.turn;
  do turn = (turn + 1) % hands.length; while (!alive(after, turn));
  const [drawn = null, ...deck] = s.deck;
  return { ...after, turn, drawn, deck, hit: false };
}

function judge(s: State): State {
  const left = s.hands.map((_, p) => p).filter((p) => alive(s, p));
  return left.length === 1 ? { ...s, over: true, winner: left[0]! } : s;
}

export function guess(s: State, target: number, at: number, number: number): State {
  const tile = target !== s.turn ? s.hands[target]?.[at] : undefined;
  if (s.over || !tile || tile.shown || !Number.isInteger(number) || number < 0 || number > 11) return s;
  const who = tr('{0} đoán thẻ {1} của {2} là {3}', seatName(s.turn), at + 1, seatName(target), number);
  if (numberOf(tile.card) === number) {
    const hands = s.hands.map((h, p) => (p === target ? h.map((t, i) => (i === at ? { ...t, shown: true } : t)) : h));
    return judge({ ...s, hands, hit: true, log: tr('{0}: trúng!', who) });
  }
  const log = tr('{0}: trật', who);
  // Hết nọc thì tự lật một thẻ kín của mình.
  if (s.drawn === null) {
    const mine = s.hands[s.turn]!.findIndex((t) => !t.shown);
    const hands = s.hands.map((h, p) => (p === s.turn ? h.map((t, i) => (i === mine ? { ...t, shown: true } : t)) : h));
    const next = judge({ ...s, hands, log });
    return next.over ? next : pass(next, false);
  }
  return judge(pass({ ...s, log }, true));
}

export const stop = (s: State): State => (s.over || !s.hit ? s : pass(s, false));

/** Thẻ kín của người khác, thẻ vừa rút và nọc chỉ còn màu (mã từ 1000, không phải số thật). */
export function view(s: State, seat: number | null): State {
  if (s.over) return s;
  const veil = (card: number, id: number) => 1000 + id * 2 + Number(isWhite(card));
  return {
    ...s,
    deck: s.deck.map(() => 0),
    drawn: s.drawn === null || seat === s.turn ? s.drawn : veil(s.drawn, 0),
    hands: s.hands.map((h, p) => (p === seat ? h : h.map((t, i) => (t.shown ? t : { ...t, card: veil(t.card, p * 50 + i + 1) })))),
  };
}
