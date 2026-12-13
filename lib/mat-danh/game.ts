import { turnGame } from '../turn-game.ts';
import { deal, guess, hint, spymaster, stop, view, type State } from './rules.ts';
import { POOL } from './words.ts';

export const MatDanh = turnGame<State>('mat-danh', (_, random) => deal(random.Shuffle, POOL), {
  hint: (s, _, text: string, count: number) => hint(s, text, count),
  guess: (s, _, i: number) => guess(s, i),
  stop: (s) => stop(s),
}, {
  also: { hint: (s, seat) => seat === spymaster(s.team) },
  view,
});
