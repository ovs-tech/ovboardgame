import { turnBrain } from '../bot.ts';
import type { BotMove } from '../bot.ts';
import { CARDS, WONDERS, type Gain } from './cards.ts';
import { quote, score, type Action, type State } from './rules.ts';

function worth(s: State, p: number, g: Gain): number {
  const before = score(s, p).learning;
  const me = s.players[p]!;
  const produce = (g.make?.length ?? 0) * (s.age === 1 ? 5 : 1);
  const learning = g.science === undefined ? 0 : 4 + before / 4;
  return (g.vp ?? 0) + (g.shields ?? 0) * (me.losses ? 3 : 2) + produce + learning + (g.per ? 4 : 0) + (g.coins ?? 0) / 3 + (g.trade ? 2 : 0);
}

export function bot(s: State): BotMove {
  const p = s.turn;
  const actions = s.hands[p]!.flatMap((card) => (['build', 'wonder', 'sell'] as const).map((type): Action => ({ type, card })));
  const value = (a: Action) => {
    const q = quote(s, p, a)!;
    if (a.type === 'sell') return 0.5;
    const gain: Gain = a.type === 'wonder' ? WONDERS[s.players[p]!.wonder]!.stages[s.players[p]!.stages]! : CARDS[a.card]!;
    return worth(s, p, gain) - (q.left + q.right + q.price) / 2 + (a.type === 'wonder' ? 1 : 0);
  };
  return ['choose', actions.filter((a) => quote(s, p, a)).sort((a, b) => value(b) - value(a))[0]!];
}

export const brain = turnBrain(bot);
