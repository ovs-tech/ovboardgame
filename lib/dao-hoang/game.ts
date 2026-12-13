import { turnGame } from '../turn-game.ts';
import * as r from './rules.ts';

export const DaoHoang = turnGame<r.State>('dao-hoang', (n, random) => r.deal(n, random.Shuffle), {
  village: (s, _, v: number) => r.village(s, v),
  city: (s, _, v: number) => r.city(s, v),
  road: (s, _, e: number) => r.road(s, e),
  roll: (s, random) => r.roll(s, random.D6(2)),
  discard: (s, _, p: number, drop: number[]) => r.discard(s, p, drop),
  rob: (s, random, hex: number, from: number | null) => r.rob(s, random.Shuffle, hex, from),
  buyDev: (s) => r.buyDev(s),
  useDev: (s, _, card: r.Dev, a?: number, b?: number) => r.useDev(s, card, a, b),
  bank: (s, _, give: number, want: number) => r.bank(s, give, want),
  offer: (s, _, give: number[], want: number[]) => r.offer(s, give, want),
  cancel: (s) => r.cancel(s),
  accept: (s, _, p: number) => r.accept(s, p),
  end: (s) => r.end(s),
}, { seated: ['discard', 'accept'], stale: ['discard'], view: r.view });
