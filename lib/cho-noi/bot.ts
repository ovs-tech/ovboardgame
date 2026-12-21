import { turnBrain } from '../bot.ts';
import type { BotMove } from '../bot.ts';
import { CARDS, CITIES, GOODS } from './data.ts';
import { buildCost, options, stallsOf, type Arg, type State } from './rules.ts';

/** Bến mà ghe đứng đó thì dựng được sạp (còn chỗ, chưa có sạp của mình). */
function worthyCity(s: State, p: number, city: number): number {
  const list = s.stalls[city]!;
  if (list.length >= s.players.length || list.includes(p)) return 0;
  return 3 + GOODS[CITIES[city]!.good]!.value - list.length;
}

function value(s: State, p: number, card: number, [a, b]: Arg): number {
  const me = s.players[p]!;
  const kind = CARDS[card]!.kind;
  switch (kind) {
    case 'build': {
      const city = me.boats[a]!;
      return 20 + GOODS[CITIES[city]!.good]!.value - buildCost(s, city);
    }
    case 'move': {
      const here = Math.max(...me.boats.map((c) => worthyCity(s, p, c)));
      const gain = worthyCity(s, p, b) - (me.boats[a] === me.boats[1 - a] ? 0 : worthyCity(s, p, me.boats[a]!));
      // Có ghe đứng sẵn ở bến dựng được rồi thì đừng chèo đi.
      return here > 0 && gain <= 0 ? -1 : Math.max(gain, 0) * 2 + 1;
    }
    case 'harvest': return 2 * stallsOf(s, p).length;
    case 'sell': return Math.min(3, me.goods[a]!) * GOODS[a]!.value * 0.7 - (me.goods[a]! <= 1 ? 1 : 0);
    case 'recall': return me.hand.length <= 2 ? 30 : me.discard.length * 1.5;
    case 'market': {
      const c = CARDS[s.market[a]!]!;
      return 6 + (c.kind === 'build' ? 3 : c.kind === 'harvest' ? 2 : 0) - c.cost.reduce((n, g) => n + GOODS[g]!.value, 0) * 0.5;
    }
  }
}

export function bot(s: State): BotMove {
  const p = s.turn;
  let best: BotMove | null = null;
  let top = -Infinity;
  for (const card of s.players[p]!.hand) {
    const list = options(s, p, card);
    // Lá không làm được gì thì chỉ đánh bỏ khi hết lá khác.
    if (!list.length) { if (top === -Infinity && !best) best = ['play', card, -1, -1]; continue; }
    for (const arg of list) {
      const v = value(s, p, card, arg);
      if (v > top) { top = v; best = ['play', card, arg[0], arg[1]]; }
    }
  }
  return best!;
}

export const brain = turnBrain(bot);
