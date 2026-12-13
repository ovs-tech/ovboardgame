import type { BotMove } from '../bot.ts';
import { sow, squaresOf, type State } from './rules.ts';

/** Chọn nước ăn được nhiều nhất, trừ đi nước ăn tốt nhất đối phương đáp lại. */
export function bot(s: State): BotMove {
  const moves = (x: State) => squaresOf(x.turn).flatMap((i) => [1, -1].map((d) => [i, d] as const))
    .filter(([i]) => x.dan[i]);
  const lead = (x: State, seat: number) => x.score[seat]! - x.score[1 - seat]!;
  const value = ([i, d]: readonly [number, number]) => {
    const next = sow(s, i, d);
    if (next.over) return lead(next, s.turn) * 100;
    return Math.min(...moves(next).map(([j, e]) => lead(sow(next, j, e), s.turn)));
  };
  const best = moves(s).sort((a, b) => value(b) - value(a))[0]!;
  return ['move', ...best];
}
