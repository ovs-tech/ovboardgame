import { openView, turnGame, type Random } from '../turn-game.ts';
import { buy, deal, end, fill, sell, type State } from './rules.ts';

const die = (random: Random) => () => random.D6(1)[0]!;

export const PhoCho = turnGame<State>('pho-cho', (n, random) => deal(n, die(random)), {
  buy: (s, _, g: number) => buy(s, g),
  sell: (s, _, g: number) => sell(s, g),
  fill: (s, random, i: number) => fill(s, die(random), i),
  end: (s, random) => end(s, die(random)),
}, { view: openView });
