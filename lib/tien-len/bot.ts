import { turnBrain } from '../bot.ts';
import { rankOf } from '../cards.ts';
import type { BotMove } from '../bot.ts';
import { combo, play, type State } from './rules.ts';

/** Mọi bộ đáng xét trong tay: cùng hạng, sảnh và đôi thông (lá lớn nhất thử đủ chất). */
function candidates(hand: number[]): number[][] {
  const ranks = Array.from({ length: 13 }, (_, r) => hand.filter((c) => rankOf(c) === r));
  const subsets = (cards: number[], size: number): number[][] =>
    size === 0 ? [[]] : cards.flatMap((c, i) => subsets(cards.slice(i + 1), size - 1).map((rest) => [c, ...rest]));
  const out = ranks.flatMap((cards) => [1, 2, 3, 4].flatMap((n) => subsets(cards, n)));
  for (const width of [1, 2]) {
    for (let from = 0; from < 12; from++) {
      let base: number[] = [];
      for (let r = from; r < 12 && ranks[r]!.length >= width; r++) {
        if (r - from >= 2) out.push(...subsets(ranks[r]!, width).map((top) => [...base, ...top]));
        base = [...base, ...ranks[r]!.slice(0, width)];
      }
    }
  }
  return out;
}

export function bot(s: State): BotMove {
  const valid = candidates(s.hands[s.turn]!).filter((cards) => play(s, cards) !== s);
  const bomb = (cards: number[]) => (s.table && combo(cards)!.type !== combo(s.table.cards)!.type ? 1 : 0);
  const top = (cards: number[]) => Math.max(...cards);
  // Mở vòng: xả lá nhỏ nhất, kèm được nhiều lá càng tốt. Đè bài: dùng bộ nhỏ nhất, để dành đồ chặt.
  const lowest = s.hands[s.turn]![0]!;
  const choice = s.table
    ? valid.sort((a, b) => bomb(a) - bomb(b) || top(a) - top(b))[0]
    : valid.filter((cards) => cards.includes(lowest)).sort((a, b) => b.length - a.length || top(a) - top(b))[0];
  return choice ? ['play', choice] : ['pass'];
}

export const brain = turnBrain(bot);
