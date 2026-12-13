import { veil, type State } from '../betting.ts';
import { turnGame } from '../turn-game.ts';
import { rules, variant } from './rules.ts';

export const XiTo = turnGame<State>('xi-to', (n, random) => rules.deal(n, random.Shuffle(variant.deck)), {
  call: (s) => rules.call(s),
  raise: (s, _, by: number) => rules.raise(s, by),
  fold: (s) => rules.fold(s),
  again: (s, random) =>
    s.over ? rules.deal(s.hands.length, random.Shuffle(variant.deck), s.winners[0]!, s.scores) : s,
}, { anyone: ['again'], view: (s, seat) => veil(s, seat, (i) => i === 0) });
