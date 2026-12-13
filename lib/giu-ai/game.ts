import { turnGame } from '../turn-game.ts';
import { deal, play, view, type State } from './rules.ts';

export const GiuAi = turnGame<State>('giu-ai', (_, random) => deal(random.Shuffle), {
  play: (s, _, card: number, at: number) => play(s, card, at),
}, { view });
