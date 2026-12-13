import { openView, turnGame } from '../turn-game.ts';
import { newGame, play, type State } from './rules.ts';

export const CoVua = turnGame<State>('co-vua', () => newGame(), {
  move: (s, _, from: number, to: number, promo?: string) => play(s, from, to, promo),
}, { view: openView });
