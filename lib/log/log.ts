/** State chỉ giữ vài dòng cuối, nên gom lại: nối phần mới vào sau đoạn trùng nhau. */
export function append(history: string[], lines: string[]): string[] {
  let same = Math.min(history.length, lines.length);
  while (same && history.slice(-same).join('\n') !== lines.slice(0, same).join('\n')) same--;
  return same === lines.length ? history : [...history, ...lines.slice(same)].slice(-60);
}
