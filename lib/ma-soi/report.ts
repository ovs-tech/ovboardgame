// Biên bản làng: mỗi đêm (kèm ngày liền sau) ai bị loại và vì sao.
import { tr } from '../i18n';
import { who } from '../names';
import type { Death } from './rules.ts';

const LINES: Record<Death['cause'], (name: string, wolf: boolean) => string> = {
  wolf: (n) => tr('Sói cắn {0}.', n),
  white: (n) => tr('Sói trắng giết {0}.', n),
  poison: (n) => tr('Phù thủy đầu độc {0}.', n),
  rust: (n) => tr('{0} chết vì kiếm gỉ.', n),
  love: (n) => tr('{0} đi theo người yêu.', n),
  vote: (n, wolf) => (wolf ? tr('Làng loại {0}: đúng là sói.', n) : tr('Làng loại nhầm {0}.', n)),
  shot: (n) => tr('Thợ săn bắn {0}.', n),
};

export function chronicle(log: Death[]): { night: number; lines: string[] }[] {
  const nights: { night: number; lines: string[] }[] = [];
  for (const { night, seat, cause, wolf } of log) {
    if (nights.at(-1)?.night !== night) nights.push({ night, lines: [] });
    nights.at(-1)!.lines.push(LINES[cause](`${who(seat)}`, wolf));
  }
  return nights;
}
