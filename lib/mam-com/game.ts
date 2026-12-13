import { turnGame } from '../turn-game.ts';
import { deal, pick, view, type State } from './rules.ts';

export const MamCom = turnGame<State>('mam-com', (n, random) => deal(n, random.Shuffle), {
  pick: (s, _, dish: number) => pick(s, dish),
}, { view });
