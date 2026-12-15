import { DECK } from '../cards.ts';
import { turnGame } from '../turn-game.ts';
import { deal, play, view, type State } from './rules.ts';

export const CatTe = turnGame<State>('cat-te', (n, random) => deal(n, random.Shuffle(DECK)), {
  play: (s, _, card: number, up: boolean) => play(s, card, up),
  again: (s, random) => (s.over ? deal(s.hands.length, random.Shuffle(DECK), s.winner!, s.scores) : s),
}, { anyone: ['again'], view });
