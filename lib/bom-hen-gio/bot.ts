import { turnBrain } from '../bot.ts';
import type { BotMove } from '../bot.ts';
import { play, type Kind, type State } from './rules.ts';

/** Ghế đang phải bấm. */
export const actor = (s: State) => s.favor ?? s.turn;

export function bot(s: State): BotMove {
  if (s.favor !== null) {
    const hand = s.hands[s.favor]!;
    return ['give', hand.find((k) => k !== 'go') ?? hand[0]!];
  }
  if (s.placing) return ['place'];
  if (s.pending) return ['resolve'];
  const hand = s.hands[s.turn]!;
  const target = s.hands.map((_, p) => p).filter((p) => p !== s.turn && s.alive[p])
    .sort((a, b) => s.hands[b]!.length - s.hands[a]!.length)[0]!;
  // Nọc càng mỏng càng dễ trúng bom, lúc đó mới né.
  if (s.deck.length < 8) for (const k of ['ep', 'ne'] as Kind[]) if (play(s, k) !== s) return ['play', k, 1, -1, null];
  const pair = hand.find((k) => k.startsWith('meo') && hand.filter((x) => x === k).length >= 2);
  if (pair && play(s, pair, 2, target) !== s) return ['play', pair, 2, target, null];
  return ['draw'];
}

export const brain = turnBrain(bot, actor);
