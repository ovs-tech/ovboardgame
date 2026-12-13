import { DECK } from '../cards.ts';
import { turnGame } from '../turn-game.ts';
import { deal, pass, play, view, type State } from './rules.ts';

export const TienLen = turnGame<State>('tien-len', (n, random) => deal(n, random.Shuffle(DECK)), {
  play: (s, _, cards: number[]) => play(s, cards),
  pass: (s) => pass(s),
}, { view });
