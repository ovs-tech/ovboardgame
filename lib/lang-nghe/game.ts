import { turnGame } from '../turn-game.ts';
import { buy, deal, done, place, reveal, view, type State } from './rules.ts';

export const LangNghe = turnGame<State>('lang-nghe', (n, random) => deal(n, random.Shuffle), {
  place: (s, random, a) => place(s, random.Shuffle, a),
  reveal: (s) => reveal(s),
  buy: (s, random, slot: number) => buy(s, random.Shuffle, slot),
  done: (s, random) => done(s, random.Shuffle),
}, { view });
