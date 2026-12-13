import { turnGame } from '../turn-game.ts';
import { catchOut, deal, draw, keep, play, shout, view, type State } from './rules.ts';

export const SacMau = turnGame<State>('sac-mau', (n, random) => deal(n, random.Shuffle), {
  play: (s, random, card: number, color?: number) => play(s, random.Shuffle, card, color),
  draw: (s, random) => draw(s, random.Shuffle),
  keep: (s) => keep(s),
  shout: (s, _, seat: number) => shout(s, seat),
  catchOut: (s, random) => catchOut(s, random.Shuffle),
}, { seated: ['shout'], anyone: ['catchOut'], stale: ['shout'], view });
