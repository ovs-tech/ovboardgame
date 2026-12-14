// Biên bản làng: mỗi đêm (kèm ngày liền sau) ai bị loại và vì sao.
import { who } from '../names';
import type { Death } from './rules.ts';

const LINES: Record<Death['cause'], (name: string, wolf: boolean) => string> = {
  wolf: (n) => `Sói cắn ${n}.`,
  white: (n) => `Sói trắng giết ${n}.`,
  poison: (n) => `Phù thủy đầu độc ${n}.`,
  rust: (n) => `${n} chết vì kiếm gỉ.`,
  love: (n) => `${n} đi theo người yêu.`,
  vote: (n, wolf) => (wolf ? `Làng loại ${n}: đúng là sói.` : `Làng loại nhầm ${n}.`),
  shot: (n) => `Thợ săn bắn ${n}.`,
};

export function chronicle(log: Death[]): { night: number; lines: string[] }[] {
  const nights: { night: number; lines: string[] }[] = [];
  for (const { night, seat, cause, wolf } of log) {
    if (nights.at(-1)?.night !== night) nights.push({ night, lines: [] });
    nights.at(-1)!.lines.push(LINES[cause](`${who(seat)}`, wolf));
  }
  return nights;
}
