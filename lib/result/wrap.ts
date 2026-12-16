// Ngắt dòng cho chữ trong SVG (SVG không tự xuống dòng).

/** `max`: bề rộng một dòng tính theo ký tự Latinh; chữ Hán, kana tính gấp đôi và ngắt được ở bất kỳ đâu. */
export function wrap(text: string, max: number): string[] {
  const wide = /[\u2e80-\u9fff\uf900-\ufaff\uff00-\uff60]/;
  const width = (s: string) => [...s].reduce((sum, c) => sum + (wide.test(c) ? 2 : 1), 0);
  const parts = text.match(/[\u2e80-\u9fff\uf900-\ufaff\uff00-\uff60]|[^\s\u2e80-\u9fff\uf900-\ufaff\uff00-\uff60]+|\s+/g) ?? [];
  const lines: string[] = [];
  let line = '';
  for (const part of parts) {
    if (line.trim() && width(line + part.trimEnd()) > max && !/^[、。，！？）」]/.test(part)) {
      lines.push(line.trim());
      line = '';
    }
    line += part;
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}
