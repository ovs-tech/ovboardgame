import { DECK } from '../cards.ts';
import { turnGame } from '../turn-game.ts';
import { arrange, deal, view, type State } from './rules.ts';

export const MauBinh = turnGame<State>('mau-binh', (n, random) => deal(n, random.Shuffle(DECK)), {
  arrange: (s, _, seat: number, cards: number[]) => arrange(s, seat, cards),
  again: (s, random) => (s.over ? deal(s.hands.length, random.Shuffle(DECK), s.scores) : s),
}, { seated: ['arrange'], anyone: ['again'], stale: ['arrange'], view });
