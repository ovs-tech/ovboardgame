import { turnGame } from '../turn-game.ts';
import { call, deal, kinh, mark, type State } from './rules.ts';

export const LoTo = turnGame<State>('lo-to', (n, random) => deal(n, random.Shuffle), {
  call: (s) => call(s),
  mark: (s, _, seat: number, n: number) => mark(s, seat, n),
  kinh: (s, _, seat: number) => kinh(s, seat),
}, { seated: ['mark', 'kinh'], anyone: ['call'] });
