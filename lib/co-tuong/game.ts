import { openView, turnGame } from '../turn-game.ts';
import { newGame, play, type State } from './rules.ts';

export const CoTuong = turnGame<State>('co-tuong', () => newGame(), {
  move: (s, _, from: number, to: number) => play(s, from, to),
}, { view: openView });
