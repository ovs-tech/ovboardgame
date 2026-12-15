// Phố chợ: mua rẻ bán đắt, giao đơn cho khách. Sau 10 ngày ai nhiều tiền nhất thắng.
import { tr } from '../i18n';
export const GOODS = [
  { name: tr('Lụa'), icon: '🧵' },
  { name: tr('Gốm'), icon: '🏺' },
  { name: tr('Trà'), icon: '🍵' },
  { name: tr('Đèn'), icon: '🏮' },
];
export const DAYS = 10, ROOM = 6, ACTIONS = 3, TOP = 9;
export interface Order { need: number[]; pay: number }
export type State = {
  prices: number[];
  stock: number[][];
  coins: number[];
  orders: Order[]; // 3 đơn đang treo
  day: number;
  acts: number; // việc còn lại trong lượt
  news: string;
  turn: number;
  winners: number[];
  over: boolean;
};

type Roll = () => number; // 1..6

function order(roll: Roll): Order {
  const need = [0, 0, 0, 0];
  const size = 2 + ((roll() - 1) % 3); // 2..4 món
  for (let i = 0; i < size; i++) need[(roll() + roll()) % 4]!++;
  // Đơn càng to trả càng hậu.
  return { need, pay: size * 5 + size * size + roll() };
}

export function deal(count: number, roll: Roll): State {
  return {
    prices: [4, 4, 4, 4],
    stock: Array.from({ length: count }, () => [0, 0, 0, 0]),
    coins: Array(count).fill(15),
    orders: [order(roll), order(roll), order(roll)],
    day: 1, acts: ACTIONS, news: tr('Chợ mở cửa'), turn: 0, winners: [], over: false,
  };
}

const held = (s: State) => s.stock[s.turn]!.reduce((a, b) => a + b, 0);
const set = <T>(list: T[], i: number, v: T) => list.map((x, k) => (k === i ? v : x));
const spend = (s: State, patch: Partial<State>): State => ({ ...s, ...patch, acts: s.acts - 1 });

export function buy(s: State, g: number): State {
  const price = s.prices[g];
  const p = s.turn;
  if (s.over || !s.acts || price === undefined || s.coins[p]! < price || held(s) >= ROOM) return s;
  return spend(s, {
    coins: set(s.coins, p, s.coins[p]! - price),
    stock: set(s.stock, p, set(s.stock[p]!, g, s.stock[p]![g]! + 1)),
    prices: set(s.prices, g, Math.min(TOP, price + 1)),
  });
}

/** Bán ra chợ thấp hơn giá mua 1, và làm giá tụt. */
export function sell(s: State, g: number): State {
  const price = s.prices[g];
  const p = s.turn;
  if (s.over || !s.acts || price === undefined || !s.stock[p]![g]) return s;
  return spend(s, {
    coins: set(s.coins, p, s.coins[p]! + Math.max(1, price - 1)),
    stock: set(s.stock, p, set(s.stock[p]!, g, s.stock[p]![g]! - 1)),
    prices: set(s.prices, g, Math.max(1, price - 1)),
  });
}

export const canFill = (s: State, i: number) => !!s.orders[i] && s.orders[i]!.need.every((n, g) => s.stock[s.turn]![g]! >= n);

export function fill(s: State, roll: Roll, i: number): State {
  if (s.over || !s.acts || !canFill(s, i)) return s;
  const p = s.turn;
  const { need, pay } = s.orders[i]!;
  return spend(s, {
    coins: set(s.coins, p, s.coins[p]! + pay),
    stock: set(s.stock, p, s.stock[p]!.map((n, g) => n - need[g]!)),
    orders: set(s.orders, i, order(roll)),
  });
}

/** Hết lượt. Hết một vòng thì sang ngày: giá lên xuống theo xúc xắc. */
export function end(s: State, roll: Roll): State {
  if (s.over) return s;
  const turn = (s.turn + 1) % s.coins.length;
  if (turn) return { ...s, turn, acts: ACTIONS };
  if (s.day >= DAYS) {
    // Hàng tồn bán xổ nửa giá.
    const coins = s.coins.map((c, p) => c + s.stock[p]!.reduce((a, n, g) => a + n * Math.floor(s.prices[g]! / 2), 0));
    const best = Math.max(...coins);
    return { ...s, coins, over: true, acts: 0, winners: coins.flatMap((v, p) => (v === best ? [p] : [])) };
  }
  const hot = (roll() - 1) % 4;
  const cold = (hot + 1 + ((roll() - 1) % 3)) % 4;
  const rise = 1 + ((roll() - 1) % 3);
  const prices = s.prices.map((v, g) => Math.max(1, Math.min(TOP, v + (g === hot ? rise : g === cold ? -rise : 0))));
  return { ...s, turn, prices, day: s.day + 1, acts: ACTIONS, news: tr('{0} hút khách, {1} ế', GOODS[hot]!.name, GOODS[cold]!.name) };
}
