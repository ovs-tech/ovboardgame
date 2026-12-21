// Chợ nổi: mỗi người một bộ bài hành động, đánh một lá rồi thu về bằng lá "Về bến".
import { tr } from '../i18n';
import { who } from '../names';
import { CARDS, CITIES, FIRST_BUY, GODS, GOODS, KINDS, START } from './data.ts';

export interface Player { coins: number; goods: number[]; boats: number[]; hand: number[]; discard: number[] }
export type State = {
  players: Player[];
  stalls: number[][]; // theo bến: ghế đã dựng sạp, đứng đầu là người dựng trước
  market: number[]; // hàng bài chợ đang mở
  deck: number[];
  turn: number;
  round: number;
  ending: boolean; // có người đã kích hoạt hồi cuối: chơi hết vòng này
  log: string[];
  winners: number[];
  over: boolean;
};
/** Tham số của một nước: [a, b], -1 là không dùng. */
export type Arg = [number, number];
type Shuffle = <T>(list: T[]) => T[];

export const MAX_ROUNDS = 14;
export const SHOWN = 5;
export const WIN_STALLS = 6;

export function deal(count: number, shuffle: Shuffle): State {
  const deck = shuffle(CARDS.map((_, i) => i).slice(FIRST_BUY));
  return {
    players: Array.from({ length: count }, () => ({ coins: 6, goods: [1, 1, 1, 1], boats: [0, 0], hand: [...START], discard: [] })),
    stalls: CITIES.map(() => []),
    market: deck.slice(0, SHOWN), deck: deck.slice(SHOWN),
    turn: 0, round: 1, ending: false, log: [], winners: [], over: false,
  };
}

export const stallsOf = (s: State, p: number) => s.stalls.flatMap((l, c) => (l.includes(p) ? [c] : []));
export const buildCost = (s: State, city: number) => 1 + s.stalls[city]!.length;
export const canPay = (goods: number[], cost: number[]) => {
  const need = [0, 0, 0, 0];
  cost.forEach((g) => need[g]!++);
  return need.every((n, g) => goods[g]! >= n);
};

/** Các bến chèo tới được trong tối đa `steps` bước. */
export function reach(from: number, steps = 2): number[] {
  const dist = new Map([[from, 0]]);
  const queue = [from];
  for (const c of queue) {
    if (dist.get(c)! >= steps) continue;
    for (const n of CITIES[c]!.adj) if (!dist.has(n)) { dist.set(n, dist.get(c)! + 1); queue.push(n); }
  }
  return [...dist.keys()].filter((c) => c !== from).sort((a, b) => a - b);
}

/** Mọi cách dùng một lá; rỗng nghĩa là lá đó không làm được gì lúc này. */
export function options(s: State, p: number, card: number): Arg[] {
  const me = s.players[p]!;
  const out: Arg[] = [];
  const boats = (each: (at: number, b: number) => void) => me.boats.forEach((at, b) => { if (!(b === 1 && me.boats[0] === at)) each(at, b); });
  switch (CARDS[card]!.kind) {
    case 'move': boats((at, b) => reach(at).forEach((to) => out.push([b, to]))); break;
    case 'build':
      boats((at, b) => {
        const list = s.stalls[at]!;
        if (list.length < s.players.length && !list.includes(p) && me.goods[CITIES[at]!.good]! >= 1 && me.coins >= buildCost(s, at)) out.push([b, -1]);
      });
      break;
    case 'harvest': if (stallsOf(s, p).length) out.push([-1, -1]); break;
    case 'sell': me.goods.forEach((n, g) => { if (n > 0) out.push([g, -1]); }); break;
    case 'recall': out.push([-1, -1]); break;
    case 'market': s.market.forEach((id, i) => { if (canPay(me.goods, CARDS[id]!.cost)) out.push([i, -1]); }); break;
  }
  return out;
}

/** Đánh một lá với tham số. Sai luật trả về đúng state cũ. */
export function play(s: State, card: number, a = -1, b = -1): State {
  if (s.over) return s;
  const p = s.turn;
  const at = s.players[p]!.hand.indexOf(card);
  if (at < 0) return s;
  const opts = options(s, p, card);
  if (opts.length && !opts.some(([x, y]) => x === a && y === b)) return s;
  const kind = CARDS[card]!.kind;
  const next: State = {
    ...s,
    players: s.players.map((pl, q) => (q === p ? { ...pl, goods: [...pl.goods], boats: [...pl.boats], hand: pl.hand.filter((_, i) => i !== at), discard: [...pl.discard, card] } : pl)),
    stalls: s.stalls.map((l) => [...l]),
    market: [...s.market], deck: [...s.deck],
  };
  const m = next.players[p]!;
  const label = KINDS[kind].name;
  let line = tr('{0} đánh {1} nhưng chưa làm được gì', who(p), label);
  if (!opts.length) { /* đánh bỏ lá */ }
  else if (kind === 'move') { m.boats[a] = b; line = tr('{0} chèo ghe tới {1}', who(p), CITIES[b]!.name); }
  else if (kind === 'build') {
    const city = m.boats[a]!;
    m.coins -= buildCost(s, city);
    m.goods[CITIES[city]!.good]!--;
    next.stalls[city]!.push(p);
    line = tr('{0} dựng sạp ở {1}', who(p), CITIES[city]!.name);
  } else if (kind === 'harvest') {
    const mine = stallsOf(next, p);
    mine.forEach((c) => m.goods[CITIES[c]!.good]!++);
    line = tr('{0} thu hàng từ {1} sạp', who(p), mine.length);
  } else if (kind === 'sell') {
    const n = Math.min(3, m.goods[a]!);
    m.goods[a]! -= n;
    m.coins += n * GOODS[a]!.value;
    line = tr('{0} bán {1} {2} được {3} xu', who(p), n, GOODS[a]!.name, n * GOODS[a]!.value);
  } else if (kind === 'recall') {
    m.hand = [...m.hand, ...m.discard];
    m.discard = [];
    m.coins += 2;
    line = tr('{0} về bến, thu bài và nhận 2 xu', who(p));
  } else {
    const id = s.market[a]!;
    CARDS[id]!.cost.forEach((g) => m.goods[g]!--);
    m.hand.push(id);
    next.market.splice(a, 1);
    if (next.deck.length) next.market.push(next.deck.shift()!);
    line = tr('{0} mua lá {1} ({2})', who(p), KINDS[CARDS[id]!.kind].name, GODS[CARDS[id]!.god]!.name);
  }
  next.log = [line];
  return advance(next);
}

function advance(s: State): State {
  const ending = s.ending || s.market.length === 0 || s.players.some((_, p) => stallsOf(s, p).length >= WIN_STALLS);
  const turn = (s.turn + 1) % s.players.length;
  if (turn !== 0) return { ...s, turn, ending };
  const round = s.round + 1;
  if (!ending && round <= MAX_ROUNDS) return { ...s, turn, round, ending };
  const totals = s.players.map((_, p) => score(s, p).total * 1000 + wealth(s, p));
  const best = Math.max(...totals);
  return { ...s, turn, round: Math.min(round, MAX_ROUNDS), ending, over: true, winners: totals.flatMap((v, p) => (v === best ? [p] : [])) };
}

export const wealth = (s: State, p: number) => s.players[p]!.goods.reduce((n, c, g) => n + c * GOODS[g]!.value, s.players[p]!.coins);
export const cardsOf = (s: State, p: number) => [...s.players[p]!.hand, ...s.players[p]!.discard];

/** Điểm một lá của thần `god` cho ghế `p`. */
export function godPoints(s: State, p: number, god: number): number {
  const mine = stallsOf(s, p);
  switch (god) {
    case 0: return Math.floor(wealth(s, p) / 5);
    case 1: return mine.length;
    case 2: return 2 * new Set(mine.map((c) => CITIES[c]!.good)).size;
    case 3: return Math.floor(cardsOf(s, p).length / 2);
    default: return 2 * s.stalls.filter((l) => l[0] === p).length;
  }
}

export function score(s: State, p: number) {
  const stalls = stallsOf(s, p).length;
  const owned = cardsOf(s, p);
  const gods = GODS.map((_, g) => owned.filter((id) => CARDS[id]!.god === g).length * godPoints(s, p, g));
  return { stalls, gods, total: stalls + gods.reduce((a, b) => a + b, 0) };
}
