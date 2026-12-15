import { turnGame } from '../turn-game.ts';
import { deal, guess, stop, view, type State } from './rules.ts';

export const MatTham = turnGame<State>('mat-tham', (n, random) => deal(n, random.Shuffle), {
  guess: (s, _, target: number, at: number, number: number) => guess(s, target, at, number),
  stop: (s) => stop(s),
}, { view });
