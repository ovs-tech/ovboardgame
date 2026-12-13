import { openView, turnGame } from '../turn-game.ts';
import { CARDS, decide, move, newGame, roll, type State } from './rules.ts';

export const TiPhu = turnGame<State>('ti-phu', (n) => newGame(n), {
  roll: (s, random) => (s.phase === 'roll' ? roll(s, random.D6(2)) : s),
  go: (s, random) => move(s, random.D6(1)[0]! - 1 + (random.D6(1)[0]! - 1) * 6),
  decide: (s, _, yes: boolean) => decide(s, yes),
}, { view: openView });
