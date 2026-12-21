// Làng nghề: xây bộ bài, đặt thợ lên ô, mua bài chợ, hội thi tài cuối vòng, tranh thanh danh ba làng.
import { tr } from '../i18n';
import { who } from '../names';
import { hide } from '../cards.ts';
import { CARDS, CONTESTS, MARKET_IDS, SPACES, START, type Gain } from './cards.ts';

export const ROUNDS = 8;
export const GOAL = 10;
export const HAND = 5;
export const TOP = 6;
export const BONUS_AT = 3;

export interface Player {
  deck: number[]; hand: number[]; discard: number[];
  played: number[]; shown: number[]; // lá đã đặt thợ, lá đã lộ (công khai)
  xu: number; gao: number; troops: number; workers: number; vp: number;
  fac: number[]; done: boolean; power: number; force: number;
}
export interface Action { card: number; space: number }
export type State = {
  players: Player[];
  market: number[];
  pile: number[];
  board: (number | null)[]; // ô -> ghế đang đứng
  round: number;
  first: number;
  turn: number;
  phase: 'act' | 'buy';
  log: string[];
  winners: number[];
  over: boolean;
};
type Shuffle = <T>(list: T[]) => T[];

const draw = (pl: Player, n: number, shuffle: Shuffle) => {
  for (let i = 0; i < n; i++) {
    if (!pl.deck.length) {
      if (!pl.discard.length) return;
      pl.deck = shuffle(pl.discard);
      pl.discard = [];
    }
    pl.hand.push(pl.deck.shift()!);
  }
};

export function deal(count: number, shuffle: Shuffle): State {
  const pile = shuffle(MARKET_IDS);
  const players = Array.from({ length: count }, (): Player => {
    const pl: Player = { deck: shuffle(START), hand: [], discard: [], played: [], shown: [], xu: 2, gao: 1, troops: 0, workers: 2, vp: 0, fac: [0, 0, 0], done: false, power: 0, force: 0 };
    draw(pl, HAND, shuffle);
    return pl;
  });
  return { players, market: pile.splice(0, 5), pile, board: SPACES.map(() => null), round: 1, first: 0, turn: 0, phase: 'act', log: [], winners: [], over: false };
}

/** Bản sao sâu; state có thể là bản nháp của immer nên không dùng structuredClone. */
const copy = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
const name = (p: number) => `${who(p)}`;

/** Nhận phần thưởng. */
function give(s: State, p: number, g: Gain, shuffle: Shuffle) {
  const pl = s.players[p]!;
  pl.xu += g.xu ?? 0; pl.gao += g.gao ?? 0; pl.troops += g.troop ?? 0; pl.vp += g.vp ?? 0;
  if (g.draw) draw(pl, g.draw, shuffle);
  if (g.fac) {
    const [f, n] = g.fac;
    const old = pl.fac[f]!;
    pl.fac[f] = Math.min(TOP, old + n);
    if (old < BONUS_AT && pl.fac[f]! >= BONUS_AT) { pl.vp += 1; s.log.push(tr('{0} đủ thanh danh ở làng, được 1 điểm', name(p))); }
  }
}

/** Đặt được lá này lên ô này không (không xét lượt). */
export function canPlace(s: State, p: number, a: Action): boolean {
  const pl = s.players[p]!, card = CARDS[a.card], sp = SPACES[a.space];
  return !!card && !!sp && pl.hand.includes(a.card) && pl.workers > 0 && card.sign === sp.sign && s.board[a.space] === null
    && pl.xu >= (sp.pay?.xu ?? 0) && pl.gao >= (sp.pay?.gao ?? 0);
}

function advance(s: State, shuffle: Shuffle): State {
  const n = s.players.length;
  for (let k = 1; k <= n; k++) {
    const q = (s.turn + k) % n;
    if (!s.players[q]!.done) { s.turn = q; s.phase = 'act'; return s; }
  }
  return endRound(s, shuffle);
}

export function place(s: State, shuffle: Shuffle, a: Action): State {
  if (s.over || s.phase !== 'act' || !canPlace(s, s.turn, a)) return s;
  const n = copy(s);
  const pl = n.players[n.turn]!, sp = SPACES[a.space]!, card = CARDS[a.card]!;
  pl.hand.splice(pl.hand.indexOf(a.card), 1);
  pl.played.push(a.card);
  pl.workers--;
  n.board[a.space] = n.turn;
  pl.xu -= sp.pay?.xu ?? 0; pl.gao -= sp.pay?.gao ?? 0;
  n.log = [tr('{0} đặt {1} vào {2}', name(n.turn), card.name, sp.name)];
  give(n, n.turn, sp.gain, shuffle);
  give(n, n.turn, card.put, shuffle);
  return advance(n, shuffle);
}

/** Lộ bài: bài còn trên tay thành lực mua và sức; dân phu dồn hết vào hội thi. */
export function reveal(s: State): State {
  if (s.over || s.phase !== 'act') return s;
  const n = copy(s);
  const pl = n.players[n.turn]!;
  pl.shown = pl.hand; pl.hand = [];
  pl.done = true;
  pl.power = pl.shown.reduce((x, id) => x + CARDS[id]!.buy, 0);
  pl.force = pl.shown.reduce((x, id) => x + CARDS[id]!.force, 0) + 2 * pl.troops;
  n.log = [tr('{0} lộ bài: {1} lực mua, {2} sức', name(n.turn), pl.power, pl.force)];
  pl.troops = 0;
  n.phase = 'buy';
  return n;
}

export function buy(s: State, _shuffle: Shuffle, slot: number): State {
  if (s.over || s.phase !== 'buy') return s;
  const id = s.market[slot];
  if (id === undefined || CARDS[id]!.cost > s.players[s.turn]!.power) return s;
  const n = copy(s);
  const pl = n.players[n.turn]!;
  pl.power -= CARDS[id]!.cost;
  pl.discard.push(id);
  if (n.pile.length) n.market[slot] = n.pile.shift()!; else n.market.splice(slot, 1);
  n.log = [tr('{0} mua {1}', name(n.turn), CARDS[id]!.name)];
  return n;
}

export function done(s: State, shuffle: Shuffle): State {
  if (s.over || s.phase !== 'buy') return s;
  const n = copy(s);
  n.players[n.turn]!.power = 0;
  n.log = [];
  return advance(n, shuffle);
}

function endRound(s: State, shuffle: Shuffle): State {
  const ct = CONTESTS[s.round - 1]!;
  const ranked = s.players.map((pl, p) => ({ p, f: pl.force })).filter((x) => x.f > 0).sort((a, b) => b.f - a.f);
  const groups: number[][] = [];
  ranked.forEach((x, i) => (i && ranked[i - 1]!.f === x.f ? groups[groups.length - 1]!.push(x.p) : groups.push([x.p])));
  s.log.push(tr('Hội thi "{0}"', ct.name));
  groups.slice(0, 2).forEach((g, i) => {
    // Hoà ở đầu thì không ai lĩnh phần nhất, cả nhóm chia phần nhì và nhóm sau mất phần.
    const prize = i === 0 && g.length === 1 ? ct.first : i === 0 || groups[0]!.length === 1 ? ct.second : null;
    if (prize) g.forEach((p) => { give(s, p, prize, shuffle); s.log.push(tr('{0} lĩnh thưởng hội thi', name(p))); });
  });
  for (const pl of s.players) {
    pl.discard.push(...pl.played, ...pl.shown, ...pl.hand);
    pl.played = []; pl.shown = []; pl.hand = [];
    pl.done = false; pl.workers = 2; pl.power = 0; pl.force = 0; pl.troops = 0;
  }
  s.board = SPACES.map(() => null);
  if (s.round >= ROUNDS || s.players.some((pl) => pl.vp >= GOAL)) return finish(s);
  s.round++;
  s.first = (s.first + 1) % s.players.length;
  s.turn = s.first;
  s.phase = 'act';
  s.players.forEach((pl) => draw(pl, HAND, shuffle));
  return s;
}

function finish(s: State): State {
  for (let f = 0; f < 3; f++) {
    const best = Math.max(...s.players.map((pl) => pl.fac[f]!));
    const lead = s.players.flatMap((pl, p) => (pl.fac[f] === best ? [p] : []));
    if (best >= 4 && lead.length === 1) { s.players[lead[0]!]!.vp += 1; s.log.push(tr('{0} dẫn đầu một làng, thêm 1 điểm', name(lead[0]!))); }
  }
  const key = (p: number) => s.players[p]!.vp * 1000 + s.players[p]!.xu + s.players[p]!.gao;
  const best = Math.max(...s.players.map((_, p) => key(p)));
  return { ...s, over: true, winners: s.players.flatMap((_, p) => (key(p) === best ? [p] : [])) };
}

export const points = (s: State, p: number) => s.players[p]!.vp;

/** Bài trên tay, bộ bài rút và chồng bài chợ của người khác bị che. */
export const view = (s: State, seat: number | null): State =>
  s.over ? s : {
    ...s,
    pile: hide(s.pile),
    players: s.players.map((pl, p) => (p === seat ? pl : { ...pl, hand: hide(pl.hand), deck: hide(pl.deck) })),
  };
