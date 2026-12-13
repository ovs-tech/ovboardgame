import { turnGame } from '../turn-game.ts';
import { bid, deal, play, view, type State } from './rules.ts';

export const ThapDen = turnGame<State>('thap-den', (n, random) => deal(n, random.Shuffle), {
  bid: (s, _, n: number) => bid(s, n),
  play: (s, random, card: number) => play(s, random.Shuffle, card),
}, { view });
