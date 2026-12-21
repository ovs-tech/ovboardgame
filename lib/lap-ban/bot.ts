import { turnBrain } from '../bot.ts';
import type { BotMove } from '../bot.ts';
import { actor, canGo, CENTER, MAX_LV, MAX_POWER, MAX_WORKERS, NEIGH, type Player, type State, upgrades } from './rules.ts';

/** Số bước ngắn nhất từ ô `a` tới một ô trong `goals`. */
function dist(a: number, goals: Set<number>): number {
  let frontier = [a];
  const seen = new Set(frontier);
  for (let d = 0; frontier.length; d++) {
    if (frontier.some((h) => goals.has(h))) return d;
    frontier = frontier.flatMap((h) => NEIGH[h]!).filter((h) => !seen.has(h) && seen.add(h));
  }
  return 99;
}

const power = (pl: Player) => Math.min(pl.suc, 5);
const best = (pl: Player) => Math.max(0, ...pl.cards);
const producing = (s: State, pl: Player) => new Set(pl.workers.filter((w) => s.terrain[w]! < 4)).size;

/** Bước đi tốt nhất của cột Đi, hoặc null khi không còn bước đáng đi. */
function step(s: State): BotMove | null {
  const p = s.turn;
  const me = s.players[p]!;
  const taken = new Set(me.workers.filter((w) => s.terrain[w]! < 4));
  const foes = s.players.filter((_, i) => i !== p);
  const open = (h: number) => s.terrain[h]! < 4 && !taken.has(h) && !foes.some((q) => q.leader === h || q.workers.includes(h));
  const goals = new Set(NEIGH.flatMap((_, h) => (open(h) ? [h] : [])));
  let top: [number, BotMove] | null = null;
  const offer = (value: number, move: BotMove) => { if (!top || value > top[0]) top = [value, move]; };
  me.workers.forEach((w, k) => {
    if (s.terrain[w]! < 4 && !s.players.some((q, i) => i !== p && q.leader === w) && me.workers.filter((x) => x === w).length === 1) return;
    for (const h of NEIGH[w]!) if (canGo(s, k + 1, h)) offer(10 - dist(h, goals), ['go', k + 1, h]);
  });
  if (me.leader !== CENTER) {
    for (const h of NEIGH[me.leader]!) {
      if (!canGo(s, 0, h)) continue;
      const foe = foes.find((q) => q.leader === h);
      if (foe && power(me) + best(me) <= power(foe) + best(foe)) continue;
      offer(4 - dist(h, new Set([CENTER])) + (foe ? 3 : 0), ['go', 0, h]);
    }
  }
  return top && (top as [number, BotMove])[0] > 0 ? (top as [number, BotMove])[1] : null;
}

/** Trả lời trận đánh: đủ thắng thì ra ít nhất có thể, không thì bỏ. */
function answer(pl: Player, target: number, tie: boolean): [number, number] {
  let pick: [number, number, number] | null = null;
  for (let pow = 0; pow <= power(pl); pow++) {
    for (const card of [0, ...pl.cards]) {
      if (pow + card < target + (tie ? 0 : 1)) continue;
      if (!pick || pow + card < pick[2]) pick = [pow, card, pow + card];
    }
  }
  return pick ? [pick[0], pick[1]] : [0, 0];
}

export function bot(s: State): BotMove {
  const p = actor(s);
  const me = s.players[p]!;
  if (s.phase === 'attack') return ['fight', power(me), best(me)];
  if (s.phase === 'defend') {
    const b = s.battle!;
    const [pow, card] = answer(me, b.pow + b.card, true);
    return ['defend', pow, card];
  }
  if (s.phase === 'pick') {
    const wins = [
      me.workers.length < MAX_WORKERS && me.res[1]! >= 1 ? 5 : 2,
      producing(s, me) ? 2 + producing(s, me) : 0.2,
      me.suc < MAX_POWER ? 3 : 0.5,
      me.res[2]! >= 1 && upgrades(me) < 2 * 4 ? 4 : me.res[0]! >= 1 ? 1.5 : 0.1,
    ];
    const col = wins.map((v, c) => [v, c] as const).filter(([, c]) => c !== me.last).sort((a, b) => b[0] - a[0])[0]![1];
    return ['pick', col];
  }
  if (s.col === 0) {
    if (!s.low && me.res[1]! >= 1 && me.workers.length < MAX_WORKERS) return ['low'];
    return (s.left > 0 && step(s)) || ['end'];
  }
  if (s.col === 1) {
    if (!s.top) return ['gom'];
    const rich = me.res.map((n, r) => [n, r] as const).sort((a, b) => b[0] - a[0])[0]!;
    if (!s.low && (rich[0] >= 4 || (me.res[3]! >= 2 && rich[1] === 3) || (rich[0] >= 2 && me.xu < 12 && me.res[2]! >= 1 && rich[1] !== 2))) return ['low', rich[1]];
    return ['end'];
  }
  if (s.col === 2) {
    if (!s.top) return ['forge'];
    if (!s.low && me.xu >= 3 && me.cards.length < 4) return ['low'];
    return ['end'];
  }
  if (!s.top && me.res[2]! >= 1) {
    const order = [1, 2, 0, 3].filter((c) => me.lv[c]! < MAX_LV).sort((a, b) => me.lv[a]! - me.lv[b]!);
    if (order.length) return ['upgrade', order[0]];
  }
  if (!s.low && me.res[0]! >= 1) return ['low'];
  return ['end'];
}

export { actor };
export const brain = turnBrain(bot, actor);
