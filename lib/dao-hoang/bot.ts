import { turnBrain } from '../bot.ts';
import type { BotMove } from '../bot.ts';
import { edgesAt, EDGES, HEXES, VERTICES } from './board.ts';
import { afford, bank, canRoad, canVillage, COST, roadLength, victims, type State } from './rules.ts';

const pips = (n: number) => (n ? 6 - Math.abs(7 - n) : 0);
const value = (s: State, v: number) => HEXES.reduce((a, h, i) => a + (h.corners.includes(v) ? pips(s.numbers[i]!) : 0), 0);

/** Ghế đang phải bấm: lúc bỏ bài thì là người còn thừa bài. */
export const actor = (s: State) => (s.phase === 'discard' ? s.players.findIndex((p) => p.discard) : s.turn);

export function bot(s: State): BotMove {
  const p = actor(s);
  const me = s.players[p]!;
  const spots = VERTICES.map((_, v) => v);
  if (s.phase === 'setup-village') {
    return ['village', spots.filter((v) => canVillage(s, p, v, true)).sort((a, b) => value(s, b) - value(s, a))[0]!];
  }
  const roads = () => EDGES.map((_, e) => e).filter((e) => canRoad(s, p, e))
    .sort((a, b) => Math.max(...EDGES[b]!.map((v) => value(s, v))) - Math.max(...EDGES[a]!.map((v) => value(s, v))));
  if (s.phase === 'setup-road') return ['road', roads()[0]!];
  if (s.phase === 'roll') return ['roll'];
  if (s.phase === 'discard') {
    const left = [...me.res];
    const drop = [0, 0, 0, 0, 0];
    for (let i = 0; i < me.discard; i++) {
      const r = left.indexOf(Math.max(...left));
      left[r]!--;
      drop[r]!++;
    }
    return ['discard', p, drop];
  }
  if (s.phase === 'robber') {
    const score = (h: number) => HEXES[h]!.corners.reduce((a, v) => a + (s.villages[v] === null ? 0 : s.villages[v] === p ? -10 : pips(s.numbers[h]!)), 0);
    const hex = HEXES.map((_, h) => h).filter((h) => h !== s.robber).sort((a, b) => score(b) - score(a))[0]!;
    return ['rob', hex, victims(s, hex)[0] ?? null];
  }
  if (s.offer) return ['cancel'];
  if (me.devs.includes('linh') && !s.played) return ['useDev', 'linh'];
  if (afford(s, p, COST.city)) {
    const v = spots.filter((v) => s.villages[v] === p && !s.cities[v]).sort((a, b) => value(s, b) - value(s, a))[0];
    if (v !== undefined && s.cities.filter((c, i) => c && s.villages[i] === p).length < 4) return ['city', v];
  }
  const open = spots.filter((v) => canVillage(s, p, v)).sort((a, b) => value(s, b) - value(s, a))[0];
  const villages = s.villages.filter((o, v) => o === p && !s.cities[v]).length;
  if (open !== undefined && afford(s, p, COST.village) && villages < 5) return ['village', open];
  const paved = s.roads.filter((o) => o === p).length;
  // Chỉ làm đường khi chưa còn chỗ dựng làng, hoặc dư gỗ gạch.
  if (paved < 15 && (s.freeRoads || (afford(s, p, COST.road) && (open === undefined || (me.res[0]! > 2 && me.res[1]! > 2))))) {
    const e = roads().sort((a, b) => {
      const gain = (e: number) => EDGES[e]!.some((v) => canVillage(s, p, v, true) && edgesAt(v).every((x) => s.roads[x] !== p)) ? 1 : 0;
      return gain(b) - gain(a);
    })[0];
    if (e !== undefined && roadLength(s, p) < 15) return ['road', e];
  }
  if (afford(s, p, COST.dev) && s.devs.length) return ['buyDev'];
  // Dư nhiều loại nào thì đổi lấy loại đang thiếu.
  const rich = me.res.indexOf(Math.max(...me.res));
  const poor = me.res.indexOf(Math.min(...me.res));
  if (me.res[rich]! >= 5 && bank(s, rich, poor) !== s) return ['bank', rich, poor];
  return ['end'];
}

export const brain = turnBrain(bot, actor);
