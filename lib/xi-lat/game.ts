import { DECK } from '../cards.ts';
import { turnGame } from '../turn-game.ts';
import { deal, hit, stand, view, type State } from './rules.ts';

export const XiLat = turnGame<State>('xi-lat', (n, random) => deal(n, random.Shuffle(DECK)), {
  hit: (s) => hit(s),
  stand: (s) => stand(s),
  again: (s, random) =>
    s.over ? deal(s.hands.length, random.Shuffle(DECK), (s.dealer + 1) % s.hands.length, s.scores) : s,
}, { anyone: ['again'], view });
