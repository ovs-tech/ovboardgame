import { turnBrain } from '../bot.ts';
import type { BotMove } from '../bot.ts';
import { ROWS, START, quote, symbols, type Action, type State } from './rules.ts';

const slots = START.flatMap((s, r) => Array.from({ length: ROWS[r]! }, (_, i) => s + i));

export function bot(s: State): BotMove {
  const p = s.turn;
  const mine = new Set(symbols(s.players[p]!));
  const options: Action[] = slots.flatMap((slot) => [
    { type: 'build', slot } as Action,
    { type: 'sell', slot } as Action,
    ...s.players[p]!.wonders.filter((w) => !w.done).map((w): Action => ({ type: 'wonder', slot, wonder: w.id })),
  ]);
  const value = (a: Action) => {
    const q = quote(s, p, a);
    if (!q) return 0;
    if (a.type === 'sell') return 0.5 - q.cost / 2;
    const g = q.gain;
    const learn = g.science === undefined ? 0 : mine.has(g.science) ? 2 : 5;
    const make = (g.make?.length ?? 0) * (s.age === 1 ? 4 : 1);
    return (g.vp ?? 0) + (g.shields ?? 0) * 2 + (g.coins ?? 0) / 2 + learn + make + (g.again ? 3 : 0) - q.cost / 2 + (a.type === 'wonder' ? 1 : 0);
  };
  return ['act', options.filter((a) => quote(s, p, a)).sort((a, b) => value(b) - value(a))[0]!];
}

export const brain = turnBrain(bot);
