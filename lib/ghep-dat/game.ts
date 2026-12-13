import { turnGame } from '../turn-game.ts';
import { deal, place, type Kind, type State } from './rules.ts';

export const GhepDat = turnGame<State>('ghep-dat', (n, random) => deal(n, random.Shuffle), {
  place: (s, _, x: number, y: number, rot: number, claim: { kind: Kind; i: number } | null) => place(s, x, y, rot, claim),
  // Chỉ giấu thứ tự trong túi.
}, { view: (s) => ({ ...s, bag: s.bag.map(() => -1) }) });
