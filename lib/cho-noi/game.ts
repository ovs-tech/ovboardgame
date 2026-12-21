import { openView, turnGame } from '../turn-game.ts';
import { deal, play, type State } from './rules.ts';

export const ChoNoi = turnGame<State>('cho-noi', (n, random) => deal(n, random.Shuffle), {
  play: (s, _, card: number, a: number, b: number) => play(s, card, a, b),
}, { view: openView });
