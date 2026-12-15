// Bài sắc màu: đánh cùng màu hoặc cùng số, ai hết bài trước thì thắng.
import { tr } from '../i18n';
import { hide } from '../cards.ts';
export type State = {
  hands: number[][];
  deck: number[];
  pile: number[]; // lá trên cùng ở cuối
  color: number;
  turn: number;
  dir: number;
  drawn: number | null; // lá vừa rút, được đánh ngay
  called: boolean[]; // đã hô "Còn một lá"
  exposed: number | null; // người quên hô, còn bị bắt được
  winner: number | null;
  over: boolean;
};

export const COLORS = ['#e5575b', '#f2c53d', '#4cae6c', '#4d8fd6'];
export const COLOR_NAMES = [tr('Đỏ'), tr('Vàng'), tr('Lá'), tr('Dương')];
export const SKIP = 10, REVERSE = 11, DRAW2 = 12, WILD = 13, WILD4 = 14;
export const DECK = Array.from({ length: 108 }, (_, i) => i);

/** 100 lá màu (mỗi màu: một số 0, hai mỗi loại 1..12), 4 đổi màu, 4 đổi màu +4. */
export const colorOf = (c: number) => (c < 100 ? Math.floor(c / 25) : null);
export const valueOf = (c: number) => (c >= 104 ? WILD4 : c >= 100 ? WILD : Math.ceil((c % 25) / 2));

type Shuffle = <T>(list: T[]) => T[];

export function deal(count: number, shuffle: Shuffle): State {
  const deck = shuffle(DECK);
  const hands = Array.from({ length: count }, (_, p) => deck.slice(p * 7, p * 7 + 7));
  const rest = deck.slice(count * 7);
  const first = rest.find((c) => c < 100 && valueOf(c) <= 9)!;
  return {
    hands, deck: rest.filter((c) => c !== first), pile: [first], color: colorOf(first)!,
    turn: 0, dir: 1, drawn: null, called: hands.map(() => false), exposed: null, winner: null, over: false,
  };
}

export function playable(s: State, card: number): boolean {
  if (s.over || !s.hands[s.turn]!.includes(card) || (s.drawn !== null && card !== s.drawn)) return false;
  const v = valueOf(card);
  if (v === WILD) return true;
  if (v === WILD4) return !s.hands[s.turn]!.some((c) => colorOf(c) === s.color);
  const top = s.pile[s.pile.length - 1]!;
  return colorOf(card) === s.color || (valueOf(top) === v && v < WILD);
}

const step = (s: State, n: number) => ((s.turn + s.dir * n) % s.hands.length + s.hands.length) % s.hands.length;

/** Chia thêm `n` lá cho người `seat`, hết nọc thì xáo lại chồng bài đã đánh. */
function give(s: State, seat: number, n: number, shuffle: Shuffle): State {
  let { deck, pile } = s;
  const got: number[] = [];
  for (let i = 0; i < n; i++) {
    if (!deck.length) {
      deck = shuffle(pile.slice(0, -1));
      pile = pile.slice(-1);
    }
    if (!deck.length) break;
    got.push(deck[0]!);
    deck = deck.slice(1);
  }
  return {
    ...s, deck, pile,
    hands: s.hands.map((h, p) => (p === seat ? [...h, ...got] : h)),
    called: s.called.map((c, p) => (p === seat ? false : c)),
  };
}

export function play(s: State, shuffle: Shuffle, card: number, color?: number): State {
  if (!playable(s, card)) return s;
  const v = valueOf(card);
  if (v >= WILD && !(color !== undefined && COLORS[color])) return s;
  const hands = s.hands.map((h, p) => (p === s.turn ? h.filter((c) => c !== card) : h));
  const left = hands[s.turn]!.length;
  let next: State = {
    ...s, hands, pile: [...s.pile, card], color: colorOf(card) ?? color!, drawn: null,
    exposed: left === 1 && !s.called[s.turn] ? s.turn : null,
  };
  if (!left) return { ...next, winner: s.turn, over: true };
  if (v === REVERSE) next.dir = -s.dir;
  let skip = v === SKIP || (v === REVERSE && s.hands.length === 2);
  if (v === DRAW2 || v === WILD4) {
    next = give(next, step(next, 1), v === DRAW2 ? 2 : 4, shuffle);
    skip = true;
  }
  return { ...next, turn: step(next, skip ? 2 : 1) };
}

export function draw(s: State, shuffle: Shuffle): State {
  if (s.over || s.drawn !== null) return s;
  const next = give({ ...s, exposed: null }, s.turn, 1, shuffle);
  const card = next.hands[s.turn]![s.hands[s.turn]!.length];
  if (card === undefined) return { ...next, turn: step(s, 1) };
  const drawn = { ...next, drawn: card };
  return playable(drawn, card) ? drawn : { ...next, turn: step(s, 1) };
}

/** Rút được lá đánh được nhưng muốn giữ. */
export const keep = (s: State): State => (s.drawn === null ? s : { ...s, drawn: null, turn: step(s, 1) });

export function shout(s: State, seat: number): State {
  if (s.over || s.called[seat] !== false || s.hands[seat]!.length > 2) return s;
  return { ...s, called: s.called.map((c, p) => c || p === seat), exposed: s.exposed === seat ? null : s.exposed };
}

/** Bắt lỗi quên hô: người đó rút 2 lá. */
export function catchOut(s: State, shuffle: Shuffle): State {
  if (s.over || s.exposed === null) return s;
  return { ...give(s, s.exposed, 2, shuffle), exposed: null };
}

/** Bài người khác và nọc bị che; lá vừa rút chỉ người rút biết. */
export const view = (s: State, seat: number | null): State =>
  s.over ? s : {
    ...s, deck: hide(s.deck), drawn: seat === s.turn ? s.drawn : null,
    hands: s.hands.map((h, p) => (p === seat ? h : hide(h))),
  };
