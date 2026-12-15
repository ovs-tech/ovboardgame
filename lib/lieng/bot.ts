import { turnBrain } from '../bot.ts';
import { toCall, type State } from '../betting.ts';
import type { BotMove } from '../bot.ts';
import { three } from '../three.ts';

export function bot(s: State): BotMove {
  const [type, value] = three(s.hands[s.turn]!);
  if (type > 0 || value === 9) return s.raises < 2 ? ['raise', 2] : ['call'];
  // Bài yếu: không phải bỏ thêm thì theo, bị tố thì úp.
  return toCall(s) === 0 || (value >= 6 && toCall(s) <= 2) ? ['call'] : ['fold'];
}

export const brain = turnBrain(bot);
