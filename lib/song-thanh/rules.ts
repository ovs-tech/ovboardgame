// Song Thành: hai người lần lượt lấy lá còn hở ra ở kim tự tháp để xây, bán hay dựng kỳ quan.
import { tr } from '../i18n';
import { who } from '../names';
import { CARDS, WONDERS, type Gain } from './cards.ts';

export const ROWS = [2, 3, 4, 5, 6];
export const START = [0, 2, 5, 9, 14];
export const MAX_WONDERS = 7;
export const SELL = 2;

export interface Player { coins: number; built: number[]; wonders: { id: number; done: boolean }[] }
export interface Action { type: 'build' | 'sell' | 'wonder'; slot: number; wonder?: number }
export type State = {
  pyramid: number[]; // id lá ở từng ô, -1 là đã lấy
  age: number;
  players: Player[];
  /** Vị trí quân sự: dương là người 0 đang lấn, âm là người 1; ±9 thì thắng. */
  front: number;
  paid: boolean[]; // 4 mốc phạt tiền: người 1 mất ở +3, +6; người 0 mất ở -3, -6
  turn: number;
  log: string[];
  winners: number[];
  by?: 'quan' | 'hoc' | 'diem';
  over: boolean;
};

type Shuffle = <T>(list: T[]) => T[];
const deck = (age: number, shuffle: Shuffle) => shuffle(CARDS.filter((c) => c.age === age).map((c) => c.id));

export function deal(shuffle: Shuffle): State {
  const w = shuffle(WONDERS.map((_, i) => i));
  const own = (from: number) => w.slice(from, from + 4).map((id) => ({ id, done: false }));
  return {
    pyramid: deck(1, shuffle), age: 1, front: 0, paid: [false, false, false, false], turn: 0, log: [], winners: [], over: false,
    players: [{ coins: 7, built: [], wonders: own(0) }, { coins: 7, built: [], wonders: own(4) }],
  };
}

/** Ô `slot` nằm ở hàng nào, cột nào. */
const rowOf = (slot: number) => START.filter((s) => s <= slot).length - 1;
/** Lấy được khi hai ô đè lên nó đều đã lấy (hàng cuối thì luôn lấy được). */
export function open(s: State, slot: number): boolean {
  if (s.pyramid[slot] === undefined || s.pyramid[slot]! < 0) return false;
  const r = rowOf(slot);
  if (r === ROWS.length - 1) return true;
  const c = slot - START[r]!;
  return s.pyramid[START[r + 1]! + c]! < 0 && s.pyramid[START[r + 1]! + c + 1]! < 0;
}

export const symbols = (pl: Player) => pl.built.flatMap((id) => CARDS[id]!.science ?? []);
const produced = (pl: Player, r: number) => pl.built.reduce((n, id) => n + (CARDS[id]!.make?.filter((m) => m === r).length ?? 0), 0);
const sellPrice = (pl: Player) => SELL + pl.built.filter((id) => CARDS[id]!.type === 'buon').length;

/** Số xu phải trả: phần thiếu tài nguyên mua giá 2 cộng số món đối thủ đang làm ra. */
export function price(s: State, p: number, res: number[], coin: number): number {
  const me = s.players[p]!;
  const other = s.players[1 - p]!;
  let total = coin;
  for (const r of new Set(res)) {
    const need = res.filter((x) => x === r).length;
    total += Math.max(0, need - produced(me, r)) * (2 + produced(other, r));
  }
  return total;
}

/** Giá và phần thưởng của một nước; null nếu nước đó không hợp lệ. */
export function quote(s: State, p: number, a: Action): { cost: number; gain: Gain } | null {
  if (s.over || p !== s.turn || !open(s, a.slot)) return null;
  const me = s.players[p]!;
  const card = CARDS[s.pyramid[a.slot]!]!;
  if (a.type === 'sell') return { cost: -sellPrice(me), gain: {} };
  if (a.type === 'build') {
    const cost = price(s, p, card.res, card.coin);
    return cost <= me.coins ? { cost, gain: card } : null;
  }
  const w = me.wonders.find((x) => x.id === a.wonder);
  if (!w || w.done || s.players.flatMap((q) => q.wonders).filter((x) => x.done).length >= MAX_WONDERS) return null;
  const cost = price(s, p, WONDERS[w.id]!.cost, 0);
  return cost <= me.coins ? { cost, gain: WONDERS[w.id]!.gain } : null;
}

function startAge(s: State, shuffle: Shuffle): State {
  const age = s.age + 1;
  // Bên đang yếu quân sự được đi trước thời đại mới.
  const turn = s.front > 0 ? 1 : s.front < 0 ? 0 : s.turn;
  return { ...s, age, pyramid: deck(age, shuffle), turn };
}

export function act(s: State, shuffle: Shuffle, a: Action): State {
  const q = quote(s, s.turn, a);
  if (!q) return s;
  const p = s.turn;
  const card = CARDS[s.pyramid[a.slot]!]!;
  const players = s.players.map((x) => ({ ...x, built: [...x.built], wonders: x.wonders.map((w) => ({ ...w })) }));
  const me = players[p]!;
  me.coins = Math.max(0, me.coins - q.cost);
  if (a.type === 'build') me.built.push(card.id);
  if (a.type === 'wonder') me.wonders.find((w) => w.id === a.wonder)!.done = true;
  me.coins += q.gain.coins ?? 0;
  const log = [...s.log.slice(-30)];
  const name = a.type === 'wonder' ? WONDERS[a.wonder!]!.name : card.name;
  log.push(a.type === 'sell' ? tr('{0} bán {1} lấy {2} xu', who(p), card.name, -q.cost)
    : a.type === 'build' ? tr('{0} xây {1}', who(p), name) : tr('{0} dựng kỳ quan {1}', who(p), name));

  let next: State = { ...s, players, pyramid: s.pyramid.map((c, i) => (i === a.slot ? -1 : c)), log };

  // Quân sự: đẩy biên và phạt tiền khi qua mốc.
  const push = q.gain.shields ?? 0;
  if (push) {
    const front = Math.max(-9, Math.min(9, s.front + (p === 0 ? push : -push)));
    const paid = [...s.paid];
    const fine = (i: number, victim: number, n: number) => {
      if (paid[i]) return;
      paid[i] = true;
      players[victim]!.coins = Math.max(0, players[victim]!.coins - n);
      log.push(tr('{0} mất {1} xu vì biên bị lấn', who(victim), n));
    };
    if (front >= 3) fine(0, 1, 2);
    if (front >= 6) fine(1, 1, 5);
    if (front <= -3) fine(2, 0, 2);
    if (front <= -6) fine(3, 0, 5);
    next = { ...next, front, paid };
    if (Math.abs(front) >= 9) return finish(next, [front > 0 ? 0 : 1], 'quan');
  }
  // Học thuật: đủ 6 ký hiệu khác nhau thì thắng ngay.
  if (new Set(symbols(me)).size >= 6) return finish(next, [p], 'hoc');

  const turn = q.gain.again ? p : 1 - p;
  next = { ...next, turn };
  if (next.pyramid.every((c) => c < 0)) {
    if (next.age === 3) return endByPoints(next);
    return startAge(next, shuffle);
  }
  return next;
}

function finish(s: State, winners: number[], by: 'quan' | 'hoc' | 'diem'): State {
  return { ...s, over: true, winners, by };
}

export function score(s: State, p: number) {
  const me = s.players[p]!;
  const cards = me.built.reduce((n, id) => n + (CARDS[id]!.vp ?? 0), 0);
  const wonders = me.wonders.reduce((n, w) => n + (w.done ? WONDERS[w.id]!.gain.vp ?? 0 : 0), 0);
  const lead = p === 0 ? s.front : -s.front;
  const military = lead >= 7 ? 10 : lead >= 4 ? 5 : lead >= 1 ? 2 : 0;
  const counts = new Map<number, number>();
  symbols(me).forEach((x) => counts.set(x, (counts.get(x) ?? 0) + 1));
  const learning = [...counts.values()].filter((n) => n >= 2).length * 4;
  const coins = Math.floor(me.coins / 3);
  return { cards, wonders, military, learning, coins, total: cards + wonders + military + learning + coins };
}

function endByPoints(s: State): State {
  const [a, b] = [score(s, 0).total, score(s, 1).total];
  return finish(s, a === b ? [0, 1] : [a > b ? 0 : 1], 'diem');
}
