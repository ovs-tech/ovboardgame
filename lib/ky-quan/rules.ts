// Kỳ quan: ba thời đại, mỗi lượt chọn kín một lá rồi chuyền phần còn lại.
import { tr } from '../i18n';
import { who } from '../names';
import { hide } from '../cards.ts';
import { CARDS, WONDERS, type Card, type Gain, type Per } from './cards.ts';

export interface Player { wonder: number; stages: number; built: number[]; coins: number; military: number; losses: number }
export interface Action { type: 'build' | 'wonder' | 'sell'; card: number }
export type State = {
  players: Player[];
  hands: number[][];
  choices: (Action | null)[];
  age: number;
  turn: number; // người đang chọn
  log: string[];
  laid?: (Action & { seat: number })[]; // lá đã lật, để bày giữa bàn; ván lưu từ bản cũ chưa có
  winners: number[];
  over: boolean;
};

type Shuffle = <T>(list: T[]) => T[];
const name = (p: number) => `${who(p)}`;

/** Bộ bài của một thời đại: đúng 7 lá mỗi người, thiếu thì lặp lại danh sách. */
function ageDeck(age: number, count: number, shuffle: Shuffle): number[] {
  const pool = CARDS.filter((c) => c.age === age && c.type !== 'hoi').map((c) => c.id);
  const guilds = age === 3 ? shuffle(CARDS.filter((c) => c.type === 'hoi').map((c) => c.id)).slice(0, count + 2) : [];
  const rest = Array.from({ length: 7 * count - guilds.length }, (_, i) => pool[i % pool.length]!);
  return shuffle([...rest, ...guilds]);
}
const dealHands = (deck: number[], count: number) => Array.from({ length: count }, (_, p) => deck.slice(p * 7, p * 7 + 7));

export function deal(count: number, shuffle: Shuffle): State {
  const wonders = shuffle(WONDERS.map((_, i) => i));
  return {
    players: Array.from({ length: count }, (_, p) => ({ wonder: wonders[p]!, stages: 0, built: [], coins: 3, military: 0, losses: 0 })),
    hands: dealHands(ageDeck(1, count, shuffle), count),
    choices: Array(count).fill(null), age: 1, turn: 0, log: [], winners: [], over: false,
  };
}

export const leftOf = (s: State, p: number) => (p + s.players.length - 1) % s.players.length;
export const rightOf = (s: State, p: number) => (p + 1) % s.players.length;

/** Mọi thứ một người đang có: lá đã xây và tầng kỳ quan đã dựng. */
export const gains = (pl: Player): Gain[] => [...pl.built.map((id) => CARDS[id]!), ...WONDERS[pl.wonder]!.stages.slice(0, pl.stages)];
/** Nguồn tài nguyên; hàng xóm chỉ mua được nguồn từ lá nguyên liệu, thủ công và kỳ quan gốc. */
const sources = (pl: Player, forSale: boolean) => [
  [WONDERS[pl.wonder]!.res],
  ...gains(pl).filter((g) => !forSale || ('type' in g && ((g as Card).type === 'tho' || (g as Card).type === 'tinh'))).flatMap((g) => g.make ?? []),
];

/** Cách trả rẻ nhất: số xu đưa hàng xóm trái, phải. null là không đủ. */
export function pay(s: State, p: number, cost: number[], price = 0): { left: number; right: number } | null {
  const me = s.players[p]!;
  const rate = (side: 'left' | 'right', r: number) =>
    gains(me).some((g) => (r < 4 ? g.trade === side : g.trade === 'made')) ? 1 : 2;
  const all = [
    ...sources(me, false).map((opts) => ({ opts, side: 'own' as const })),
    ...sources(s.players[leftOf(s, p)]!, true).map((opts) => ({ opts, side: 'left' as const })),
    ...sources(s.players[rightOf(s, p)]!, true).map((opts) => ({ opts, side: 'right' as const })),
  ];
  const budget = me.coins - price;
  if (budget < 0) return null;
  let best: { left: number; right: number } | null = null;
  const used = all.map(() => false);
  const walk = (i: number, left: number, right: number) => {
    if (left + right > budget || (best && left + right >= best.left + best.right)) return;
    if (i === cost.length) { best = { left, right }; return; }
    const r = cost[i]!;
    const tried = new Set<string>();
    all.forEach((src, k) => {
      const kind = `${src.side}:${src.opts.join()}`;
      // Nguồn giống hệt nhau chỉ cần thử một.
      if (used[k] || tried.has(kind) || !src.opts.includes(r)) return;
      tried.add(kind);
      used[k] = true;
      walk(i + 1, left + (src.side === 'left' ? rate('left', r) : 0), right + (src.side === 'right' ? rate('right', r) : 0));
      used[k] = false;
    });
  };
  walk(0, 0, 0);
  return best;
}

export type Quote = { left: number; right: number; price: number; free: boolean };

/** Giá để làm một việc với một lá; null là không làm được. */
export function quote(s: State, p: number, a: Action): Quote | null {
  const me = s.players[p]!;
  const c = CARDS[a.card];
  if (!c || !s.hands[p]!.includes(a.card)) return null;
  if (a.type === 'sell') return { left: 0, right: 0, price: 0, free: true };
  if (a.type === 'wonder') {
    const next = WONDERS[me.wonder]!.stages[me.stages];
    const cost = next && pay(s, p, next.cost);
    return cost ? { ...cost, price: 0, free: false } : null;
  }
  if (me.built.some((id) => CARDS[id]!.name === c.name)) return null;
  if (c.from && me.built.some((id) => CARDS[id]!.name === c.from)) return { left: 0, right: 0, price: 0, free: true };
  const cost = pay(s, p, c.cost, c.price);
  return cost && { ...cost, price: c.price, free: false };
}

export function choose(s: State, a: Action): State {
  if (s.over || !quote(s, s.turn, a)) return s;
  const choices = s.choices.map((x, p) => (p === s.turn ? { type: a.type, card: a.card } : x));
  const next = { ...s, choices };
  const waiting = choices.indexOf(null);
  return waiting >= 0 ? { ...next, turn: waiting } : reveal(next);
}

function count(s: State, p: number, per: Per): number {
  const who = per.who === 'self' ? [p] : per.who === 'near' ? [leftOf(s, p), rightOf(s, p)] : [p, leftOf(s, p), rightOf(s, p)];
  return who.reduce((n, q) => {
    const pl = s.players[q]!;
    return n + per.of.reduce((m, of) => m + (of === 'tang' ? pl.stages : of === 'thua' ? pl.losses : pl.built.filter((id) => CARDS[id]!.type === of).length), 0);
  }, 0);
}

/** Lật cùng lúc: tính giá trên bàn cũ, rồi mới xây và trả tiền. */
function reveal(s: State): State {
  const quotes = s.choices.map((a, p) => quote(s, p, a!)!);
  const players = s.players.map((pl) => ({ ...pl, built: [...pl.built] }));
  const log: string[] = [];
  s.choices.forEach((a, p) => {
    const q = quotes[p]!;
    const me = players[p]!;
    me.coins -= q.left + q.right + q.price;
    players[leftOf(s, p)]!.coins += q.left;
    players[rightOf(s, p)]!.coins += q.right;
    if (a!.type === 'sell') me.coins += 3;
    else if (a!.type === 'wonder') me.stages++;
    else me.built.push(a!.card);
    log.push(`${name(p)} ${a!.type === 'build' ? tr('xây {0}', CARDS[a!.card]!.name) : a!.type === 'wonder' ? tr('dựng kỳ quan') : tr('bán một lá lấy 3 xu')}`);
  });
  const laid = [...(s.laid ?? []), ...s.choices.map((a, p) => ({ ...a!, seat: p }))];
  const next: State = { ...s, players, log, laid, choices: s.choices.map(() => null), turn: 0 };
  s.choices.forEach((a, p) => {
    if (a!.type === 'sell') return;
    const gain: Gain = a!.type === 'wonder' ? WONDERS[players[p]!.wonder]!.stages[players[p]!.stages - 1]! : CARDS[a!.card]!;
    players[p]!.coins += (gain.coins ?? 0) + (gain.per?.coins ? gain.per.coins * count(next, p, gain.per) : 0);
  });

  let hands = s.hands.map((h, p) => {
    const out = [...h];
    out.splice(out.indexOf(s.choices[p]!.card), 1);
    return out;
  });
  // Thời đại 2 chuyền ngược chiều.
  if (hands[0]!.length > 1) {
    const n = hands.length;
    hands = hands.map((_, p) => hands[(p + (s.age === 2 ? 1 : n - 1)) % n]!);
    return { ...next, hands };
  }
  return war({ ...next, hands: hands.map(() => []) });
}

const shields = (pl: Player) => gains(pl).reduce((n, g) => n + (g.shields ?? 0), 0);

/** Cuối thời đại đánh với hai hàng xóm. */
function war(s: State): State {
  const power = s.players.map(shields);
  const win = [1, 3, 5][s.age - 1]!;
  const players = s.players.map((pl, p) => {
    let { military, losses } = pl;
    for (const q of [leftOf(s, p), rightOf(s, p)]) {
      if (power[p]! > power[q]!) military += win;
      if (power[p]! < power[q]!) { military -= 1; losses++; }
    }
    return { ...pl, military, losses };
  });
  const next = { ...s, players, log: [...s.log, tr('Hết thời đại {0}, đã phân thắng bại quân sự', s.age)] };
  if (s.age < 3) return next; // game.ts chia bài thời đại mới
  const totals = players.map((_, p) => score(next, p).total * 100 + players[p]!.coins);
  const best = Math.max(...totals);
  return { ...next, over: true, winners: totals.flatMap((v, p) => (v === best ? [p] : [])) };
}

/** Chia bài thời đại kế khi mọi tay đã hết. */
export function nextAge(s: State, shuffle: Shuffle): State {
  if (s.over || s.hands.some((h) => h.length)) return s;
  return { ...s, age: s.age + 1, hands: dealHands(ageDeck(s.age + 1, s.players.length, shuffle), s.players.length) };
}

export function science(symbols: number[], wild: number): number {
  if (wild > 0) return Math.max(...[0, 1, 2].map((k) => science(symbols.map((n, i) => n + (i === k ? 1 : 0)), wild - 1)));
  return symbols.reduce((a, n) => a + n * n, 0) + 7 * Math.min(...symbols);
}

export function score(s: State, p: number) {
  const pl = s.players[p]!;
  const all = gains(pl);
  const military = pl.military;
  const coins = Math.floor(pl.coins / 3);
  const wonder = WONDERS[pl.wonder]!.stages.slice(0, pl.stages).reduce((n, g) => n + (g.vp ?? 0), 0);
  const cards = pl.built.reduce((n, id) => {
    const c = CARDS[id]!;
    return n + (c.vp ?? 0) + (c.per?.vp ? c.per.vp * count(s, p, c.per) : 0);
  }, 0);
  const learning = science([0, 1, 2].map((k) => all.filter((g) => g.science === k).length), all.filter((g) => g.science === 3).length);
  return { military, coins, wonder, cards, learning, total: military + coins + wonder + cards + learning };
}

/** Bài trên tay và lá đã chọn (chưa lật) của người khác bị che. */
export const view = (s: State, seat: number | null): State =>
  s.over ? s : {
    ...s,
    hands: s.hands.map((h, p) => (p === seat ? h : hide(h))),
    choices: s.choices.map((c, p) => (p === seat || !c ? c : { type: 'sell', card: -1 })),
  };
