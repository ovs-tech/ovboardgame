import { turnGame } from '../turn-game.ts';
import { buy, deal, give, pass, reserve, take, view, type State } from './rules.ts';

export const ThoNgoc = turnGame<State>('tho-ngoc', (n, random) => deal(n, random.Shuffle), {
  take: (s, _, colors: number[]) => take(s, colors),
  give: (s, _, color: number) => give(s, color),
  reserve: (s, _, id: number) => reserve(s, id),
  buy: (s, _, id: number) => buy(s, id),
  pass: (s) => pass(s),
}, { view });
