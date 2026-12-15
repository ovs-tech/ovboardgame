// Danh hiệu cuối ván cho biên bản.
import { tr } from '../i18n';
import type { Color, State } from './rules.ts';

export function awards({ players, stats }: State): { color: Color; title: string }[] {
  if (!stats) return [];
  /** Người có số lớn nhất, bỏ qua nếu ai cũng 0. */
  const most = (counts: number[], title: (n: number) => string) => {
    const color = players.reduce((best, c) => (counts[c]! > counts[best]! ? c : best));
    return counts[color]! ? [{ color, title: title(counts[color]!) }] : [];
  };
  return [
    ...(stats.first === null ? [] : [{ color: stats.first, title: tr('Vua về chuồng') }]),
    ...most(stats.kicks, (n) => tr('Sát thủ: đá {0} lần', n)),
    ...most(stats.kicked, (n) => tr('Bị đá nhiều nhất: {0} lần', n)),
    ...most(stats.waits, (n) => tr('Xui nhất: {0} lượt chờ', n)),
  ];
}
