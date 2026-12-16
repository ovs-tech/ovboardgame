import { turnBrain } from '../bot.ts';
import { bestStep, sideOf } from '../grid.ts';
import type { BotMove } from '../bot.ts';
import { advance, inCheck, legalMoves, type State } from './rules.ts';

const VALUE: Record<string, number> = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0 };

// Đếm quân, thưởng nhẹ cho quân (trừ vua) đứng gần giữa bàn.
const score = (s: State) =>
  s.board.reduce((sum, p, i) => {
    if (!p) return sum;
    const kind = p.toUpperCase();
    const centre = kind === 'K' ? 0 : 7 - Math.abs(3.5 - (i % 8)) - Math.abs(3.5 - (i >> 3));
    return sum + (VALUE[kind]! + centre * 4) * (sideOf(p) === s.turn ? 1 : -1);
  }, 0);

export function bot(s: State): BotMove | null {
  const m = bestStep(s, { legalMoves, advance, score, capture: (p) => VALUE[p.toUpperCase()]! + 1, none: (x) => (inCheck(x.board, x.turn) ? -100000 : 0) });
  return m && ['move', m.from, m.to, m.promo];
}

export const brain = turnBrain(bot);
