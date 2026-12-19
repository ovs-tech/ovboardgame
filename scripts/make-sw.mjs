// Sau khi build: liệt kê toàn bộ file tĩnh kèm mã hash để chơi được khi mất mạng.
// Tên cache đổi theo nội dung nên mỗi release là một cache mới; cách tải và cập nhật nằm ở `sw-template.js`.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const root = 'out';
const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
const walk = (dir) =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
const sha1 = (data) => createHash('sha1').update(data).digest('hex');

const files = walk(root)
  .filter((f) => !f.endsWith('sw.js'))
  .map((f) => [
    (process.env.BASE_PATH ?? '') + '/' + relative(root, f).split(sep).join('/').replace(/index\.html$/, ''),
    sha1(readFileSync(f)),
  ]);

writeFileSync(
  join(root, 'sw.js'),
  `const VERSION = '${version}';
const CACHE = 'ovbg-${sha1(JSON.stringify(files)).slice(0, 10)}';
const FILES = ${JSON.stringify(files)};
${readFileSync(new URL('./sw-template.js', import.meta.url), 'utf8')}`,
);
console.log(`sw.js: ${files.length} file`);
