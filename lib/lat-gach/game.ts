import { turnGame } from '../turn-game.ts';
import { deal, take, type State } from './rules.ts';

export const LatGach = turnGame<State>('lat-gach', (n, random) => deal(n, random.Shuffle), {
  take: (s, random, from: number, color: number, row: number) => take(s, random.Shuffle, from, color, row),
  // Chỉ giấu thứ tự trong túi.
}, { view: (s) => ({ ...s, bag: s.bag.map(() => -1) }) });
