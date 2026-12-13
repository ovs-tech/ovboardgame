import { DECK } from '../cards.ts';
import { turnGame } from '../turn-game.ts';
import { deal, discard, draw, eat, view, type State } from './rules.ts';

export const Phom = turnGame<State>('phom', (n, random) => deal(n, random.Shuffle(DECK)), {
  draw: (s) => draw(s),
  eat: (s) => eat(s),
  discard: (s, _, card: number) => discard(s, card),
  again: (s, random) => (s.over ? deal(s.hands.length, random.Shuffle(DECK), s.result!.winner, s.scores) : s),
}, { anyone: ['again'], view });
