import { turnBrain } from '../bot.ts';
import type { BotMove } from '../bot.ts';
import { bonus, buy, CARDS, GOLD, price, reserve, type State } from './rules.ts';

/** Mua được thì mua thẻ lời nhất; không thì gom đá cho thẻ gần mua được nhất. */
export function bot(s: State): BotMove {
  const me = s.players[s.turn]!;
  const have = bonus(me);
  const open = [...me.held, ...s.shown.flat()];
  const missing = (id: number) => CARDS[id]!.cost.map((n, c) => Math.max(0, n - have[c]! - me.gems[c]!));
  const rank = (id: number) => missing(id).reduce((a, b) => a + b, 0) * 2 - CARDS[id]!.points;
  if (s.returning) {
    const spare = [0, 1, 2, 3, 4].filter((c) => me.gems[c]).sort((a, b) => me.gems[b]! - me.gems[a]!)[0];
    return ['give', spare ?? GOLD];
  }
  const can = open.filter((id) => price(me, id) && buy(s, id) !== s).sort((a, b) => CARDS[b]!.points - CARDS[a]!.points || CARDS[b]!.tier - CARDS[a]!.tier)[0];
  if (can !== undefined) return ['buy', can];
  const goal = [...open].sort((a, b) => rank(a) - rank(b))[0];
  const need = goal === undefined ? [0, 0, 0, 0, 0] : missing(goal);
  const colors = [0, 1, 2, 3, 4].filter((c) => s.bank[c]!).sort((a, b) => need[b]! - need[a]!);
  if (colors.length && me.gems.reduce((a, b) => a + b, 0) <= 8) return ['take', colors.slice(0, 3)];
  if (goal !== undefined && reserve(s, goal) !== s) return ['reserve', goal];
  if (colors.length) return ['take', colors.slice(0, 3)];
  // Thẻ đang nhắm có thể đã ở trên tay: còn giữ được thẻ nào thì giữ, vì luật chỉ cho bỏ lượt khi hết cách.
  const other = [...s.shown.flat(), -1, -2, -3].find((id) => reserve(s, id) !== s);
  return other !== undefined ? ['reserve', other] : ['pass'];
}

export const brain = turnBrain(bot);
