import { turnBrain } from '../bot.ts';
import type { BotMove } from '../bot.ts';
import { isWhite, numberOf, type State } from './rules.ts';

/** Số còn có thể ở một thẻ kín, chỉ dựa vào thẻ của mình và thẻ đã lật. */
export function candidates(s: State, target: number, at: number): number[] {
  const seen = new Set(s.hands.flatMap((h, p) => h.filter((t) => t.shown || p === s.turn).map((t) => t.card)));
  if (s.drawn !== null) seen.add(s.drawn);
  const row = s.hands[target]!;
  const low = Math.max(-1, ...row.slice(0, at).filter((t) => t.shown).map((t) => t.card));
  const high = Math.min(24, ...row.slice(at + 1).filter((t) => t.shown).map((t) => t.card));
  const colour = isWhite(row[at]!.card);
  return Array.from({ length: 24 }, (_, c) => c).filter((c) => c > low && c < high && isWhite(c) === colour && !seen.has(c)).map(numberOf);
}

export function bot(s: State): BotMove {
  let best: { target: number; at: number; list: number[] } | null = null;
  s.hands.forEach((h, target) => h.forEach((t, at) => {
    if (target === s.turn || t.shown) return;
    const list = candidates(s, target, at);
    if (!best || list.length < best.list.length) best = { target, at, list };
  }));
  const { target, at, list } = best!;
  // Đã trúng một thẻ mà phần còn lại mơ hồ thì thôi.
  if (s.hit && list.length > 2) return ['stop'];
  return ['guess', target, at, list[Math.floor(list.length / 2)]!];
}

export const brain = turnBrain(bot);
