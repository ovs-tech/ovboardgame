import type { BotMove, Brain } from '../bot.ts';
import type { State } from './rules.ts';

/** Máy lật bài sau cùng, khi mọi người thật đã nặn xong. */
export function bot(s: State, isBot: (seat: number) => boolean): BotMove | null {
  if (s.over || s.shown.some((shown, p) => !shown && !isBot(p))) return null;
  const seat = s.shown.findIndex((shown) => !shown);
  return seat < 0 ? null : ['reveal', seat];
}

export const brain: Brain<State> = bot;
