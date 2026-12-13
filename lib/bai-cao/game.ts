import { DECK } from '../cards.ts';
import { turnGame } from '../turn-game.ts';
import { deal, reveal, view, type State } from './rules.ts';

export const BaiCao = turnGame<State>('bai-cao', (n, random) => deal(n, random.Shuffle(DECK)), {
  reveal: (s, _, seat: number) => reveal(s, seat),
  again: (s, random) => (s.over ? deal(s.hands.length, random.Shuffle(DECK), s.scores) : s),
}, { seated: ['reveal'], anyone: ['again'], stale: ['reveal'], view });
