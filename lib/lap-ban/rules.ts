// Lập bản: các tộc người lập bản trên vùng núi. Mỗi lượt chọn một cột việc (không được chọn lại cột lượt trước),
// đi, gom, nâng cấp, đánh nhau bằng sức cộng lá bài; ai đủ 6 sao thì thắng.
import { HEXES } from '../dao-hoang/board.ts';
import { tr } from '../i18n';
import { who } from '../names';

export const RES = [
  { name: tr('Lúa'), color: '#d9b84a' },
  { name: tr('Gỗ'), color: '#3f7d46' },
  { name: tr('Đá'), color: '#8a8f99' },
  { name: tr('Muối'), color: '#7fc4d6' },
];
export const HOME = 4;
export const PEAK = 5;
export const CENTER = 9;
export const COLS = [tr('Đi'), tr('Gom'), tr('Rèn'), tr('Nâng')];
export const STARS: Record<string, string> = {
  tran1: tr('Thắng trận đầu'),
  tran2: tr('Thắng trận thứ hai'),
  nang: tr('Nâng 5 bậc'),
  tho: tr('Đủ 4 thợ'),
  suc: tr('Sức đầy 10'),
  xu: tr('Có 12 xu'),
  dinh: tr('Thủ lĩnh trên đỉnh'),
  dat: tr('Giữ 4 ô đất'),
};
export const NEED = 6;
export const TURNS = 24; // hết chừng này lượt mỗi người thì dừng, ai nhiều sao nhất thắng
export const MAX_POWER = 10;
export const MAX_WORKERS = 4;
export const MAX_LV = 2;

export const NEIGH: number[][] = HEXES.map((a, i) => HEXES.flatMap((b, j) => (i !== j && Math.hypot(a.x - b.x, a.y - b.y) < 1.9 ? [j] : [])));
const HOMES: Record<number, number[]> = { 2: [7, 11], 3: [0, 11, 16], 4: [0, 2, 18, 16] };

export interface Player {
  res: number[];
  xu: number;
  suc: number;
  cards: number[]; // giá trị các lá bài chiến đang cầm
  lv: number[]; // bậc nâng của bốn cột
  leader: number;
  workers: number[];
  wins: number;
  stars: string[];
  last: number; // cột lượt trước, -1 nếu chưa đi
}
export interface Battle { def: number; hex: number; from: number; pow: number; card: number }
export type State = {
  terrain: number[];
  homes: number[];
  players: Player[];
  phase: 'pick' | 'act' | 'attack' | 'defend';
  col: number;
  top: boolean; // phần trên của cột đã làm
  low: boolean; // phần dưới đã làm
  left: number; // số bước còn lại của cột Đi
  battle: Battle | null;
  turns: number;
  turn: number;
  log: string;
  winner: number | null;
  over: boolean;
};

type Shuffle = <T>(list: T[]) => T[];
const name = (p: number) => `${who(p)}`;
const patch = (s: State, p: number, change: Partial<Player>) => s.players.map((pl, i) => (i === p ? { ...pl, ...change } : pl));

export function deal(count: number, shuffle: Shuffle): State {
  const homes = HOMES[Math.min(4, Math.max(2, count))]!.slice(0, count);
  const pool = shuffle(Array.from({ length: 18 }, (_, i) => i % 4));
  const terrain = HEXES.map((_, i) => (i === CENTER ? PEAK : homes.includes(i) ? HOME : pool.pop()!));
  const players: Player[] = homes.map((h) => ({
    res: [1, 1, 1, 1], xu: 2, suc: 2, cards: [1, 2], lv: [0, 0, 0, 0], leader: h, workers: [h, h], wins: 0, stars: [], last: -1,
  }));
  return { terrain, homes, players, phase: 'pick', col: -1, top: false, low: false, left: 0, battle: null, turns: 0, turn: 0, log: '', winner: null, over: false };
}

/** Ghế phải bấm: lúc bên giữ trả lời thì là người bị đánh. */
export const actor = (s: State) => (s.phase === 'defend' && s.battle ? s.battle.def : s.turn);

export const upgrades = (pl: Player) => pl.lv.reduce((a, b) => a + b, 0);
const enemiesAt = (s: State, p: number, hex: number) =>
  s.players.flatMap((q, i) => (i !== p && (q.leader === hex || q.workers.includes(hex)) ? [i] : []));

/** Ghi các sao mới đủ điều kiện, rồi xem đã hết ván chưa. */
function settle(s: State): State {
  let log = s.log;
  const players = s.players.map((pl, p) => {
    const spots = new Set([pl.leader, ...pl.workers].filter((h) => s.terrain[h] !== HOME));
    const got: string[] = [];
    const check = (id: string, ok: boolean) => { if (ok && !pl.stars.includes(id)) got.push(id); };
    check('tran1', pl.wins >= 1);
    check('tran2', pl.wins >= 2);
    check('nang', upgrades(pl) >= 5);
    check('tho', pl.workers.length >= MAX_WORKERS);
    check('suc', pl.suc >= MAX_POWER);
    check('xu', pl.xu >= 12);
    check('dinh', pl.leader === CENTER);
    check('dat', spots.size >= 4);
    if (!got.length) return pl;
    log = tr('{0} được sao: {1}', name(p), got.map((g) => STARS[g]).join(', '));
    return { ...pl, stars: [...pl.stars, ...got] };
  });
  const next = { ...s, players, log };
  const best = Math.max(...players.map((p) => p.stars.length));
  if (best < NEED && s.turns < TURNS * players.length) return next;
  // Nhiều sao nhất thắng, bằng nhau thì nhiều xu hơn, rồi tới người đi trước.
  let win = 0;
  players.forEach((q, i) => {
    const w = players[win]!;
    if (q.stars.length > w.stars.length || (q.stars.length === w.stars.length && q.xu > w.xu)) win = i;
  });
  return { ...next, over: true, winner: win };
}

export function pick(s: State, col: number): State {
  const pl = s.players[s.turn]!;
  if (s.over || s.phase !== 'pick' || !COLS[col] || pl.last === col) return s;
  return { ...s, phase: 'act', col, top: false, low: false, left: col === 0 ? 2 + pl.lv[0]! : 0, log: tr('{0} chọn cột {1}', name(s.turn), COLS[col]) };
}

/** Thợ không vào ô có quân địch; thủ lĩnh vào ô có thủ lĩnh địch thì đánh nhau. */
export function canGo(s: State, unit: number, hex: number): boolean {
  const p = s.turn;
  const pl = s.players[p]!;
  const from = unit === 0 ? pl.leader : pl.workers[unit - 1];
  if (s.over || s.phase !== 'act' || s.col !== 0 || s.left <= 0 || from === undefined || !NEIGH[from]!.includes(hex)) return false;
  return unit === 0 || enemiesAt(s, p, hex).length === 0;
}

export function go(s: State, unit: number, hex: number): State {
  if (!canGo(s, unit, hex)) return s;
  const p = s.turn;
  const pl = s.players[p]!;
  const foe = s.players.findIndex((q, i) => i !== p && q.leader === hex);
  if (unit === 0 && foe >= 0) {
    return { ...s, phase: 'attack', battle: { def: foe, hex, from: pl.leader, pow: 0, card: 0 }, log: tr('{0} đánh {1}', name(p), name(foe)) };
  }
  let players = s.players;
  // Thợ địch ở ô đó chạy về bản.
  if (unit === 0) {
    players = players.map((q, i) => (i !== p && q.workers.includes(hex) ? { ...q, workers: q.workers.map((w) => (w === hex ? s.homes[i]! : w)) } : q));
  }
  players = players.map((q, i) => (i !== p ? q : unit === 0 ? { ...q, leader: hex } : { ...q, workers: q.workers.map((w, k) => (k === unit - 1 ? hex : w)) }));
  return settle({ ...s, players, left: s.left - 1 });
}

const legalCard = (pl: Player, card: number) => card === 0 || pl.cards.includes(card);
const legalPow = (pl: Player, pow: number) => Number.isInteger(pow) && pow >= 0 && pow <= Math.min(pl.suc, 5);

/** Bên đánh chọn sức và lá bài (0 là không dùng bài). */
export function fight(s: State, pow: number, card: number): State {
  const pl = s.players[s.turn]!;
  if (s.over || s.phase !== 'attack' || !s.battle || !legalPow(pl, pow) || !legalCard(pl, card)) return s;
  return { ...s, phase: 'defend', battle: { ...s.battle, pow, card } };
}

/** Bên giữ trả lời rồi phân thắng thua. Hoà thì bên giữ thắng. */
export function defend(s: State, pow: number, card: number): State {
  const b = s.battle;
  if (s.over || s.phase !== 'defend' || !b) return s;
  const att = s.turn;
  const dp = s.players[b.def]!;
  if (!legalPow(dp, pow) || !legalCard(dp, card)) return s;
  const win = b.pow + b.card > pow + card;
  const spend = (pl: Player, p: number, c: number) => ({ suc: pl.suc - p, cards: c ? pl.cards.filter((_, i) => i !== pl.cards.indexOf(c)) : pl.cards });
  let players = patch(s, att, spend(s.players[att]!, b.pow, b.card));
  players = players.map((q, i) => (i === b.def ? { ...q, ...spend(dp, pow, card) } : q));
  players = players.map((q, i) => {
    if (win) {
      if (i === att) return { ...q, leader: b.hex, wins: q.wins + 1, xu: q.xu + 2 };
      if (i === b.def) return { ...q, leader: s.homes[i]!, workers: q.workers.map((w) => (w === b.hex ? s.homes[i]! : w)) };
    } else {
      if (i === att) return { ...q, leader: s.homes[att]! };
      if (i === b.def) return { ...q, wins: q.wins + 1, xu: q.xu + 2 };
    }
    return q;
  });
  return settle({ ...s, players, phase: 'act', battle: null, left: s.left - 1, log: tr('{0} thắng trận', name(win ? att : b.def)) });
}

/** Phần trên của cột Gom: mỗi thợ gom một thứ của ô mình đứng; ô có thợ được thêm theo bậc. */
export function gom(s: State): State {
  const pl = s.players[s.turn]!;
  if (s.over || s.phase !== 'act' || s.col !== 1 || s.top) return s;
  const res = [...pl.res];
  for (const h of new Set(pl.workers)) {
    const kind = s.terrain[h]!;
    if (kind < 4) res[kind]! += pl.workers.filter((w) => w === h).length + pl.lv[1]!;
  }
  return settle({ ...s, players: patch(s, s.turn, { res }), top: true });
}

/** Phần trên của cột Rèn: thêm sức. */
export function forge(s: State): State {
  const pl = s.players[s.turn]!;
  if (s.over || s.phase !== 'act' || s.col !== 2 || s.top) return s;
  return settle({ ...s, players: patch(s, s.turn, { suc: Math.min(MAX_POWER, pl.suc + 2 + pl.lv[2]!) }), top: true });
}

/** Phần trên của cột Nâng: trả 1 đá nâng một cột lên một bậc. */
export function upgrade(s: State, col: number): State {
  const pl = s.players[s.turn]!;
  if (s.over || s.phase !== 'act' || s.col !== 3 || s.top || !COLS[col] || pl.lv[col]! >= MAX_LV || pl.res[2]! < 1) return s;
  const res = pl.res.map((n, r) => (r === 2 ? n - 1 : n));
  return settle({ ...s, players: patch(s, s.turn, { res, lv: pl.lv.map((n, i) => (i === col ? n + 1 : n)) }), top: true });
}

/**
 * Phần dưới của cột đã chọn, có trả giá:
 * Đi: 1 gỗ gọi thêm một thợ về bản. Gom: 2 thứ cùng loại (`arg`) đổi lấy xu.
 * Rèn: 1 xu lấy thêm một lá bài mạnh. Nâng: 1 lúa đổi lấy xu và sức.
 */
export function low(s: State, arg = 0): State {
  const p = s.turn;
  const pl = s.players[p]!;
  if (s.over || s.phase !== 'act' || s.low) return s;
  const lv = pl.lv[s.col] ?? 0;
  const pay = (r: number, n: number) => pl.res.map((x, i) => (i === r ? x - n : x));
  let change: Partial<Player>;
  if (s.col === 0) {
    if (pl.res[1]! < 1 || pl.workers.length >= MAX_WORKERS) return s;
    change = { res: pay(1, 1), workers: [...pl.workers, s.homes[p]!] };
  } else if (s.col === 1) {
    if (!RES[arg] || pl.res[arg]! < 2) return s;
    change = { res: pay(arg, 2), xu: pl.xu + 2 + lv };
  } else if (s.col === 2) {
    if (pl.xu < 1) return s;
    change = { xu: pl.xu - 1, cards: [...pl.cards, Math.min(5, 2 + lv)] };
  } else if (s.col === 3) {
    if (pl.res[0]! < 1) return s;
    change = { res: pay(0, 1), xu: pl.xu + 1 + lv, suc: Math.min(MAX_POWER, pl.suc + 1) };
  } else return s;
  return settle({ ...s, players: patch(s, p, change), low: true });
}

export function end(s: State): State {
  if (s.over || s.phase !== 'act') return s;
  const players = patch(s, s.turn, { last: s.col });
  return settle({ ...s, players, phase: 'pick', col: -1, top: false, low: false, left: 0, turns: s.turns + 1, turn: (s.turn + 1) % s.players.length });
}
