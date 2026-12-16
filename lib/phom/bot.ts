import { turnBrain } from '../bot.ts';
import type { BotMove } from '../bot.ts';
import { canDiscard, edible, split, value, type State } from './rules.ts';

export function bot(s: State): BotMove {
  if (s.phase === 'take') return edible(s) === null ? ['draw'] : ['eat'];
  const hand = s.hands[s.turn]!;
  // Đánh lá để lại ít điểm rác nhất; hoà thì đánh lá ít cơ hội ghép và to nhất.
  const pairs = (card: number) =>
    hand.filter((c) => c !== card && (value(c) === value(card) || ((c & 3) === (card & 3) && Math.abs(value(c) - value(card)) <= 2))).length;
  const score = (card: number) => split(hand.filter((c) => c !== card), s.eaten[s.turn])!.points * 100 + pairs(card) * 10 - value(card);
  return ['discard', hand.filter((c) => canDiscard(s, c)).sort((a, b) => score(a) - score(b))[0]!];
}

export const brain = turnBrain(bot);
