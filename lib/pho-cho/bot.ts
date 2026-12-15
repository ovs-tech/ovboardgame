import { turnBrain } from '../bot.ts';
import type { BotMove } from '../bot.ts';
import { canFill, DAYS, ROOM, type State } from './rules.ts';

export function bot(s: State): BotMove {
  if (!s.acts) return ['end'];
  const p = s.turn;
  const stock = s.stock[p]!;
  const fill = s.orders.findIndex((_, i) => canFill(s, i));
  if (fill >= 0) return ['fill', fill];
  // Đơn dễ làm nhất: thiếu ít, trả nhiều.
  const missing = (i: number) => s.orders[i]!.need.map((n, g) => Math.max(0, n - stock[g]!));
  const goal = [0, 1, 2].sort((a, b) => missing(a).reduce((x, y) => x + y, 0) - missing(b).reduce((x, y) => x + y, 0) || s.orders[b]!.pay - s.orders[a]!.pay)[0]!;
  const want = missing(goal).findIndex((n, g) => n > 0 && s.prices[g]! <= s.coins[p]!);
  const total = stock.reduce((a, b) => a + b, 0);
  const extra = stock.findIndex((n, g) => n > s.orders[goal]!.need[g]!);
  if (extra >= 0 && (total >= ROOM || s.day === DAYS || s.prices[extra]! >= 6)) return ['sell', extra];
  if (want >= 0 && total < ROOM && s.day < DAYS) return ['buy', want];
  return ['end'];
}

export const brain = turnBrain(bot);
