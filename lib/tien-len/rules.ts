// Luật tiến lên miền Nam: hàm thuần. Lá lớn hơn là số lớn hơn (xem cards.ts).
import { hide } from '../cards.ts';
import { DECK, rankOf } from '../cards.ts';

export type State = {
  hands: number[][];
  turn: number;
  table: { cards: number[]; by: number } | null;
  passed: boolean[];
  ranking: number[]; // ghế theo thứ tự về đích
  first: number | null; // lá bắt buộc có trong nước mở ván
  over: boolean;
};

export interface Combo {
  type: 'same' | 'straight' | 'pairs';
  size: number; // số lá
  top: number; // lá lớn nhất
}

const TWO = 12;

export function combo(cards: number[]): Combo | null {
  const sorted = [...cards].sort((a, b) => a - b);
  const ranks = sorted.map(rankOf);
  const size = sorted.length;
  const top = sorted[size - 1]!;
  if (size === 0) return null;
  if (size <= 4 && ranks.every((r) => r === ranks[0])) return { type: 'same', size, top };
  if (size < 3 || rankOf(top) === TWO) return null;
  if (ranks.every((r, i) => r === ranks[0]! + i)) return { type: 'straight', size, top };
  if (size >= 6 && size % 2 === 0 && ranks.every((r, i) => r === ranks[0]! + Math.floor(i / 2)))
    return { type: 'pairs', size, top };
  return null;
}

/** a đè được b không: cùng kiểu thì so lá lớn nhất, ngoài ra chỉ có chặt heo/chặt chặt. */
export function beats(a: Combo, b: Combo): boolean {
  if (a.type === b.type && a.size === b.size) return a.top > b.top;
  const quad = a.type === 'same' && a.size === 4;
  const pairs = (n: number) => a.type === 'pairs' && a.size >= n * 2;
  if (b.type === 'same' && rankOf(b.top) === TWO) {
    if (b.size === 1) return quad || pairs(3);
    if (b.size === 2) return quad || pairs(4);
    return false;
  }
  if (b.type === 'pairs' && b.size === 6) return quad || pairs(4);
  if (b.type === 'same' && b.size === 4) return pairs(4);
  return false;
}

export function deal(count: number, deck: number[] = DECK): State {
  const hands = Array.from({ length: count }, (_, p) => deck.slice(p * 13, p * 13 + 13).sort((a, b) => a - b));
  const first = Math.min(...hands.flat());
  return {
    hands,
    turn: hands.findIndex((h) => h.includes(first)),
    table: null,
    passed: hands.map(() => false),
    ranking: [],
    first,
    over: false,
  };
}

/** Chọn người đi tiếp; hết người đè được thì mở vòng mới. */
function next(s: State): State {
  const count = s.hands.length;
  const after = (from: number, ok: (p: number) => boolean) =>
    Array.from({ length: count }, (_, i) => (from + 1 + i) % count).find(ok);
  const seat = after(s.turn, (p) => s.hands[p]!.length > 0 && !s.passed[p]);
  if (seat !== undefined && seat !== s.table?.by) return { ...s, turn: seat };
  const by = s.table!.by;
  const lead = s.hands[by]!.length ? by : after(by, (p) => s.hands[p]!.length > 0)!;
  return { ...s, turn: lead, table: null, passed: s.passed.map(() => false) };
}

export function play(s: State, cards: number[]): State {
  if (s.over) return s;
  const hand = s.hands[s.turn]!;
  const mine = combo(cards);
  if (!mine || new Set(cards).size !== cards.length || !cards.every((c) => hand.includes(c))) return s;
  if (s.table ? !beats(mine, combo(s.table.cards)!) : s.first !== null && !cards.includes(s.first)) return s;
  const hands = s.hands.map((h, p) => (p === s.turn ? h.filter((c) => !cards.includes(c)) : h));
  const ranking = hands[s.turn]!.length ? s.ranking : [...s.ranking, s.turn];
  const table = { cards: [...cards].sort((a, b) => a - b), by: s.turn };
  const state = { ...s, hands, ranking, table, first: null };
  if (ranking.length === hands.length - 1) {
    const last = hands.findIndex((h) => h.length > 0);
    return { ...state, ranking: [...ranking, last], over: true };
  }
  return next(state);
}

export function pass(s: State): State {
  if (s.over || !s.table) return s;
  return next({ ...s, passed: s.passed.map((v, p) => v || p === s.turn) });
}

/** Bài trên tay chỉ chủ nó thấy; hết ván thì lật. */
export const view = (s: State, seat: number | null): State =>
  s.over ? s : { ...s, hands: s.hands.map((h, p) => (p === seat ? h : hide(h))) };
