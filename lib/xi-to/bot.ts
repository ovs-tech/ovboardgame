import { turnBrain } from '../bot.ts';
import { toCall, type State } from '../betting.ts';
import type { BotMove } from '../bot.ts';
import { num } from '../cards.ts';
import { evaluate } from '../poker.ts';

export function bot(s: State): BotMove {
  const hand = s.hands[s.turn]!;
  const type = evaluate(hand)[0]!;
  if (type >= 2) return s.raises < 2 ? ['raise', 2] : ['call'];
  if (type === 1 || toCall(s) === 0) return ['call'];
  // Chưa có đôi: theo khi còn sớm và có lá cao.
  return s.round <= 2 && toCall(s) <= 2 && hand.some((c) => num(c) >= 13) ? ['call'] : ['fold'];
}

export const brain = turnBrain(bot);
