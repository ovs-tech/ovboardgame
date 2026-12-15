import { openView, turnGame } from '../turn-game.ts';
import { newGame, place, type State } from './rules.ts';

export const Caro = turnGame<State>('caro', () => newGame(), {
  place: (s, _, at: number) => place(s, at),
}, { view: openView });
