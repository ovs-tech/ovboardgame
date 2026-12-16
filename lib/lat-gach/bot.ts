import { turnBrain } from '../bot.ts';
import type { BotMove } from '../bot.ts';
import { FIRST, fits, type State } from './rules.ts';

/** Ưu tiên lấp đầy hàng chờ, tránh làm rơi gạch xuống sàn. */
export function bot(s: State): BotMove {
  const b = s.boards[s.turn]!;
  let best: [number, BotMove] = [-Infinity, ['take']];
  [s.center, ...s.factories].forEach((source, i) => {
    for (const color of new Set(source.filter((t) => t !== FIRST))) {
      const got = source.filter((t) => t === color).length;
      for (let row = -1; row < 5; row++) {
        if (row >= 0 && !fits(b, row, color)) continue;
        const room = row < 0 ? 0 : row + 1 - b.lines[row]!.n;
        const spill = Math.max(0, got - room);
        const value = Math.min(got, room) + (row >= 0 && got >= room ? 3 + row / 2 : 0) - spill * 2;
        if (value > best[0]) best = [value, ['take', i - 1, color, row]];
      }
    }
  });
  return best[1];
}

export const brain = turnBrain(bot);
