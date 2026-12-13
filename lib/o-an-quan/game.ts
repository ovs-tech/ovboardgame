import { openView, turnGame } from '../turn-game.ts';
import { newGame, sow, type State } from './rules.ts';

export const OAnQuan = turnGame<State>('o-an-quan', () => newGame(), {
  move: (s, _, from: number, dir: number) => sow(s, from, dir),
}, { view: openView });
