import { turnBrain } from '../bot.ts';
import { bestStep, sideOf } from '../grid.ts';
import type { BotMove } from '../bot.ts';
import { advance, legalMoves, type State } from './rules.ts';

const VALUE: Record<string, number> = { R: 900, C: 450, H: 400, E: 200, A: 200, P: 100, K: 0 };

const score = (s: State) =>
  s.board.reduce((sum, p, i) => {
    if (!p) return sum;
    const kind = p.toUpperCase();
    const side = sideOf(p);
    const crossed = kind === 'P' && (side === 0 ? i < 45 : i >= 45) ? 80 : 0;
    const centre = kind === 'H' || kind === 'C' ? (4 - Math.abs(4 - (i % 9))) * 5 : 0;
    return sum + (VALUE[kind]! + crossed + centre) * (side === s.turn ? 1 : -1);
  }, 0);

export function bot(s: State): BotMove | null {
  const m = bestStep(s, { legalMoves, advance, score, capture: (p) => VALUE[p.toUpperCase()]! + 1, none: () => -100000 });
  return m && ['move', m.from, m.to];
}

export const brain = turnBrain(bot);
