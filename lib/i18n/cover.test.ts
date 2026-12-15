import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { CATALOG } from './cat';

function sources(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) sources(p, out);
    else if (/\.tsx?$/.test(e.name) && !/\.test\.ts$/.test(e.name)) out.push(p);
  }
  return out;
}

const ph = (s: string) => (s.match(/\{\d+\}/g) ?? []).sort().join();

test('mọi câu trong tr() đều có bản dịch en, zh, ja với đủ biến', () => {
  const missing: string[] = [];
  let calls = 0;
  for (const file of [...sources('app'), ...sources('lib')]) {
    if (file.replace(/\\/g, '/').startsWith('lib/i18n/')) continue;
    const text = readFileSync(file, 'utf8');
    for (const m of text.matchAll(/\btr\(\s*('(?:[^'\\\n]|\\.)*')/g)) {
      calls++;
      const key = new Function(`return ${m[1]}`)() as string;
      const entry = CATALOG.get(key);
      if (!entry) { missing.push(`${file}: ${key}`); continue; }
      entry.forEach((t, i) => {
        if (!t) missing.push(`${file}: trống ${['en', 'zh', 'ja'][i]}: ${key}`);
        else if (ph(t) !== ph(key)) missing.push(`${file}: biến lệch ${['en', 'zh', 'ja'][i]}: ${key}`);
      });
    }
  }
  assert.ok(calls > 1000, `chỉ thấy ${calls} lời gọi tr()`);
  assert.deepEqual(missing, []);
});
