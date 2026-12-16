import type { BotMove, Brain } from '../bot.ts';
import { compareKeys, evaluate, subsets } from '../poker.ts';
import type { State } from './rules.ts';

const value = (key: number[]) => key[0]! + key[1]! / 15 + (key[2] ?? 0) / 225;

/** Thử mọi cách chia 13 lá, lấy cách không lủng có ba chi mạnh nhất. Dùng cả cho nút "Xếp giúp". */
export function best(hand: number[]): number[] {
  let top = -1;
  let choice: number[] = [];
  for (const back of subsets(hand, 5)) {
    const rest = hand.filter((c) => !back.includes(c));
    const a = evaluate(back);
    for (const mid of subsets(rest, 5)) {
      const b = evaluate(mid);
      if (compareKeys(a, b) < 0) continue;
      const front = rest.filter((c) => !mid.includes(c));
      const c = evaluate(front);
      if (compareKeys(b, c) < 0) continue;
      // Chi 3 ít lá nên bộ ở đó đáng giá hơn.
      const score = value(a) + value(b) * 1.1 + value(c) * 1.3;
      if (score > top) [top, choice] = [score, [...front, ...mid, ...back]];
    }
  }
  return choice;
}

/** Máy binh bài của ghế máy đầu tiên chưa binh. */
export function bot(s: State, isBot: (seat: number) => boolean): BotMove | null {
  const seat = s.done.findIndex((d, p) => !d && isBot(p));
  return s.over || seat < 0 ? null : ['arrange', seat, best(s.hands[seat]!)];
}

export const brain: Brain<State> = bot;
