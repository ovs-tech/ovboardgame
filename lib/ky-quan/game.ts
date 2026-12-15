import { turnGame } from '../turn-game.ts';
import { choose, deal, nextAge, type Action, view, type State } from './rules.ts';

export const KyQuan = turnGame<State>('ky-quan', (n, random) => deal(n, random.Shuffle), {
  choose: (s, random, a: Action) => {
    const next = choose(s, a);
    return next === s ? s : nextAge(next, random.Shuffle);
  },
}, { view });
