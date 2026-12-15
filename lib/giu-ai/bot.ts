import { turnBrain } from '../bot.ts';
import type { BotMove } from '../bot.ts';
import { armOf, open, PASSES, power, strength, type State } from './rules.ts';

/** Ưu tiên lá ghép được thế với lá đã bày ở ải đó; ải trống thì dùng lá nhỏ. */
export function bot(s: State): BotMove {
  const hand = s.hands[s.turn]!;
  let best: [number, BotMove] = [-Infinity, ['play']];
  for (let at = 0; at < PASSES; at++) {
    if (!open(s, at)) continue;
    const mine = s.sides[at]![s.turn]!;
    for (const card of hand) {
      const pair = [...mine, card];
      let value: number;
      if (pair.length === 3) value = strength(pair) / 10 + 2;
      else if (pair.length === 2) {
        const [a, b] = pair as [number, number];
        const gap = Math.abs(power(a) - power(b));
        value = (armOf(a) === armOf(b) ? (gap <= 2 ? 20 : 8) : gap === 0 ? 15 : gap <= 2 ? 6 : 0) + (power(a) + power(b)) / 4;
      } else value = 5 + power(card) / 3;
      value -= Math.abs(at - 3) / 10;
      if (value > best[0]) best = [value, ['play', card, at]];
    }
  }
  return best[1];
}

export const brain = turnBrain(bot);
