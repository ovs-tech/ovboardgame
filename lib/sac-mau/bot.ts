import { turnBrain } from '../bot.ts';
import type { BotMove } from '../bot.ts';
import { colorOf, playable, valueOf, WILD, type State } from './rules.ts';

export function bot(s: State): BotMove {
  const hand = s.hands[s.turn]!;
  if (hand.length === 2 && !s.called[s.turn] && hand.some((c) => playable(s, c))) return ['shout', s.turn];
  const count = (color: number) => hand.filter((c) => colorOf(c) === color).length;
  // Giữ lá đổi màu tới khi bí.
  const card = hand.filter((c) => playable(s, c))
    .sort((a, b) => Number(valueOf(a) >= WILD) - Number(valueOf(b) >= WILD) || valueOf(b) - valueOf(a))[0];
  if (card === undefined) return s.drawn === null ? ['draw'] : ['keep'];
  return ['play', card, [0, 1, 2, 3].sort((a, b) => count(b) - count(a))[0]!];
}

export const brain = turnBrain(bot);
