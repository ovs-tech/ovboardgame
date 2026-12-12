import type { BotMove } from '../bot.ts';
import { points, type State } from './rules.ts';

export const bot = (s: State): BotMove =>
  [points(s.hands[s.turn]!) < (s.turn === s.dealer ? 16 : 17) ? 'hit' : 'stand'];
