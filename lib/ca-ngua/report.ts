// Danh hiệu cuối ván cho biên bản.
import type { Color, State } from './rules.ts';

export function awards({ players, stats }: State): { color: Color; title: string }[] {
  if (!stats) return [];
  /** Người có số lớn nhất, bỏ qua nếu ai cũng 0. */
  const most = (counts: number[], title: (n: number) => string) => {
    const color = players.reduce((best, c) => (counts[c]! > counts[best]! ? c : best));
    return counts[color]! ? [{ color, title: title(counts[color]!) }] : [];
  };
  return [
    ...(stats.first === null ? [] : [{ color: stats.first, title: 'Vua về chuồng' }]),
    ...most(stats.kicks, (n) => `Sát thủ: đá ${n} lần`),
    ...most(stats.kicked, (n) => `Bị đá nhiều nhất: ${n} lần`),
    ...most(stats.waits, (n) => `Xui nhất: ${n} lượt chờ`),
  ];
}
