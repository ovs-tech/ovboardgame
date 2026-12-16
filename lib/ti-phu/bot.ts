import { turnBrain } from '../bot.ts';
import type { BotMove } from '../bot.ts';
import { offer, type State } from './rules.ts';

/** Mua/xây khi sau đó vẫn còn đủ tiền phòng thân. */
export const bot = (s: State): BotMove =>
  s.phase === 'roll' ? ['roll']
  : s.phase === 'move' ? ['go']
  : ['decide', s.money[s.turn]! - offer(s) >= 200];

export const brain = turnBrain(bot);
