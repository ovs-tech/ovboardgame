// Thợ ngọc: gom đá, mua thẻ để được giảm giá, hút khách quý. Đủ 15 điểm thì vào vòng cuối.
import { hide } from '../cards.ts';
export const GEMS = ['💎', '🔷', '🟢', '🔴', '⚫', '🟡']; // 5 màu + vàng (đá đa năng)
export const GOLD = 5;

export interface Card { id: number; tier: number; color: number; points: number; cost: number[] }
export interface Noble { id: number; need: number[] }

// Mỗi mẫu: [điểm, ...giá theo độ lệch màu so với màu thẻ]. Xoay 5 màu thành đủ bộ.
const SHAPES: number[][][] = [
  [[0, 0, 1, 1, 1, 1], [0, 0, 1, 2, 1, 1], [0, 0, 2, 2, 0, 1], [0, 1, 0, 0, 3, 1], [0, 0, 0, 2, 0, 2], [0, 0, 0, 3, 0, 0], [0, 0, 2, 0, 0, 1], [1, 0, 4, 0, 0, 0]],
  [[1, 2, 2, 3, 0, 0], [1, 2, 0, 3, 0, 3], [2, 0, 0, 5, 0, 0], [2, 0, 5, 3, 0, 0], [2, 1, 0, 0, 4, 2], [3, 6, 0, 0, 0, 0]],
  [[3, 0, 3, 3, 5, 3], [4, 0, 7, 0, 0, 0], [4, 3, 6, 3, 0, 0], [5, 3, 7, 0, 0, 0]],
];
export const CARDS: Card[] = SHAPES.flatMap((shapes, tier) => shapes.flatMap(([points, ...cost]) =>
  [0, 1, 2, 3, 4].map((color) => ({ id: 0, tier, color, points: points!, cost: [0, 1, 2, 3, 4].map((c) => cost[(c - color + 5) % 5]!) }))))
  .map((c, id) => ({ ...c, id }));
export const NOBLES: Noble[] = [[4, 4, 0, 0, 0], [0, 4, 4, 0, 0], [0, 0, 4, 4, 0], [0, 0, 0, 4, 4], [4, 0, 0, 0, 4], [3, 3, 3, 0, 0], [0, 3, 3, 3, 0], [0, 0, 3, 3, 3], [3, 0, 0, 3, 3], [3, 3, 0, 0, 3]]
  .map((need, id) => ({ id, need }));

export interface Player { gems: number[]; cards: number[]; held: number[]; points: number }
export type State = {
  bank: number[];
  decks: number[][];
  shown: number[][]; // 3 hàng, mỗi hàng 4 thẻ
  nobles: number[];
  players: Player[];
  turn: number;
  returning: boolean; // đang quá 10 đá, phải trả
  winners: number[];
  over: boolean;
};

type Shuffle = <T>(list: T[]) => T[];

export function deal(count: number, shuffle: Shuffle): State {
  const decks = [0, 1, 2].map((tier) => shuffle(CARDS.filter((c) => c.tier === tier).map((c) => c.id)));
  return {
    bank: [...Array(5).fill(count === 2 ? 4 : count === 3 ? 5 : 7), 5],
    shown: decks.map((d) => d.slice(0, 4)),
    decks: decks.map((d) => d.slice(4)),
    nobles: shuffle(NOBLES.map((n) => n.id)).slice(0, count + 1),
    players: Array.from({ length: count }, () => ({ gems: Array(6).fill(0), cards: [], held: [], points: 0 })),
    turn: 0, returning: false, winners: [], over: false,
  };
}

export const bonus = (p: Player) => [0, 1, 2, 3, 4].map((c) => p.cards.filter((id) => CARDS[id]!.color === c).length);
const total = (gems: number[]) => gems.reduce((a, b) => a + b, 0);
const setPlayer = (s: State, patch: Partial<Player>) => s.players.map((p, i) => (i === s.turn ? { ...p, ...patch } : p));

function finish(s: State): State {
  const me = s.players[s.turn]!;
  if (total(me.gems) > 10) return { ...s, returning: true };
  let next: State = { ...s, returning: false };
  // Khách quý tự ghé, mỗi lượt một người.
  const have = bonus(me);
  const guest = s.nobles.find((n) => NOBLES[n]!.need.every((k, c) => have[c]! >= k));
  if (guest !== undefined) next = { ...next, nobles: s.nobles.filter((n) => n !== guest), players: setPlayer(next, { points: me.points + 3 }) };
  const turn = (s.turn + 1) % s.players.length;
  // Người đầu bàn mở màn nên hết vòng mới tính thắng.
  if (turn === 0 && next.players.some((p) => p.points >= 15)) {
    const rank = next.players.map((p) => p.points * 100 - p.cards.length);
    const best = Math.max(...rank);
    return { ...next, over: true, winners: rank.flatMap((v, p) => (v === best ? [p] : [])) };
  }
  return { ...next, turn };
}

/** Lấy 3 đá khác màu (ít hơn nếu ngân hàng không đủ 3 màu), hoặc 2 đá cùng màu khi còn từ 4. */
export function take(s: State, colors: number[]): State {
  if (s.over || s.returning || !colors.every((c) => c >= 0 && c < GOLD && s.bank[c]! > 0)) return s;
  const pair = colors.length === 2 && colors[0] === colors[1];
  if (pair ? s.bank[colors[0]!]! < 4 : new Set(colors).size !== colors.length
    || colors.length !== Math.min(3, s.bank.slice(0, 5).filter((n) => n > 0).length)) return s;
  const gems = [...s.players[s.turn]!.gems];
  const bank = [...s.bank];
  for (const c of colors) { gems[c]!++; bank[c]!--; }
  return finish({ ...s, bank, players: setPlayer(s, { gems }) });
}

export function give(s: State, color: number): State {
  const me = s.players[s.turn]!;
  if (s.over || !s.returning || !me.gems[color]) return s;
  const gems = [...me.gems];
  const bank = [...s.bank];
  gems[color]!--;
  bank[color]!++;
  return finish({ ...s, bank, players: setPlayer(s, { gems }) });
}

/** Lật thẻ mới vào chỗ thẻ `id` vừa lấy đi. */
function refill(s: State, id: number): State {
  const tier = CARDS[id]!.tier;
  const [top, ...deck] = s.decks[tier]!;
  return {
    ...s,
    shown: s.shown.map((row, t) => (t === tier ? row.flatMap((c) => (c !== id ? [c] : top === undefined ? [] : [top])) : row)),
    decks: s.decks.map((d, t) => (t === tier ? deck : d)),
  };
}

/** Giữ một thẻ trên bàn (hoặc thẻ kín đầu chồng khi id = -1-hàng), kèm 1 đá vàng nếu còn. */
export function reserve(s: State, id: number): State {
  const me = s.players[s.turn]!;
  const tier = id < 0 ? -1 - id : CARDS[id]?.tier;
  if (s.over || s.returning || me.held.length >= 3 || tier === undefined) return s;
  const card = id < 0 ? s.decks[tier]?.[0] : id;
  if (card === undefined || (id >= 0 && !s.shown[tier]!.includes(id))) return s;
  const gems = [...me.gems];
  const bank = [...s.bank];
  if (bank[GOLD]! > 0) { bank[GOLD]!--; gems[GOLD]!++; }
  const next = { ...s, bank, players: setPlayer(s, { held: [...me.held, card], gems }) };
  return finish(id < 0 ? { ...next, decks: s.decks.map((d, t) => (t === tier ? d.slice(1) : d)) } : refill(next, id));
}

/** Số đá phải trả mỗi loại, hoặc null nếu không đủ. */
export function price(p: Player, id: number): number[] | null {
  const have = bonus(p);
  const pay = CARDS[id]!.cost.map((n, c) => Math.min(p.gems[c]!, Math.max(0, n - have[c]!)));
  const short = CARDS[id]!.cost.reduce((a, n, c) => a + Math.max(0, n - have[c]! - pay[c]!), 0);
  return short <= p.gems[GOLD]! ? [...pay, short] : null;
}

export function buy(s: State, id: number): State {
  const me = s.players[s.turn]!;
  const tier = CARDS[id]?.tier;
  if (s.over || s.returning || tier === undefined) return s;
  const mine = me.held.includes(id);
  const pay = price(me, id);
  if (!pay || (!mine && !s.shown[tier]!.includes(id))) return s;
  const next: State = {
    ...s,
    bank: s.bank.map((n, c) => n + pay[c]!),
    players: setPlayer(s, {
      gems: me.gems.map((n, c) => n - pay[c]!),
      cards: [...me.cards, id],
      held: me.held.filter((c) => c !== id),
      points: me.points + CARDS[id]!.points,
    }),
  };
  return finish(mine ? next : refill(next, id));
}

/** Không làm được gì (hiếm) thì bỏ lượt. */
export function pass(s: State): State {
  if (s.over || s.returning) return s;
  const me = s.players[s.turn]!;
  const stuck = s.bank.slice(0, 5).every((n) => !n) && me.held.length >= 3
    && ![...me.held, ...s.shown.flat()].some((id) => price(me, id));
  return stuck ? finish(s) : s;
}

/** Chồng bài úp và thẻ người khác đang giữ bị che. */
export const view = (s: State, seat: number | null): State =>
  s.over ? s : {
    ...s, decks: s.decks.map(hide),
    players: s.players.map((pl, p) => (p === seat ? pl : { ...pl, held: hide(pl.held) })),
  };
