import { turnGame } from '../turn-game.ts';
import {
  buy, choose, deal, declare, giveGold, giveItem, go, levelUp, pickHero, proceed, ready, special, take, throwDie, view, type State,
} from './rules.ts';

export const TruYeu = turnGame<State>('tru-yeu', (n, random) => deal(n, random.Shuffle), {
  choose: (s, random, index: number) => choose(s, random.Shuffle, index),
  pickHero: (s, random, index: number, style: number, spec: number) => pickHero(s, random.Shuffle, index, style, spec),
  roll: (s, random) => throwDie(s, random.Shuffle),
  declare: (s, _, index: number) => declare(s, index),
  special: (s) => special(s),
  proceed: (s, random) => proceed(s, random.Shuffle),
  go: (s, random, seat: number, detour: boolean) => go(s, random.Shuffle, seat, detour),
  ready: (s, _, seat: number, index: number) => ready(s, seat, index),
  buy: (s, _, seat: number) => buy(s, seat),
  take: (s, random, seat: number, index: number) => take(s, random.Shuffle, seat, index),
  levelUp: (s, _, seat: number) => levelUp(s, seat),
  giveGold: (s, _, seat: number, to: number) => giveGold(s, seat, to),
  giveItem: (s, _, seat: number, index: number, to: number) => giveItem(s, seat, index, to),
}, {
  anyone: ['proceed'],
  seated: ['go', 'ready', 'buy', 'take', 'levelUp', 'giveGold', 'giveItem'],
  stale: ['go'],
  view,
});
