import { turnBrain } from '../bot.ts';
import type { BotMove } from '../bot.ts';
import { num } from '../cards.ts';
import { canBeat, type State } from './rules.ts';

export function bot(s: State): BotMove {
  const hand = [...s.hands[s.turn]!].sort((a, b) => num(a) - num(b));
  // Mở vòng: còn sớm thì ra lá lớn nhất để kiếm tùng, vòng 5 giữ lá lớn cho vòng 6.
  if (!s.plays.length) return ['play', s.trick === 5 ? hand[0]! : hand.at(-1)!, true];
  const beat = hand.find((c) => canBeat(s, c));
  return beat === undefined ? ['play', hand[0]!, false] : ['play', beat, true];
}

export const brain = turnBrain(bot);
