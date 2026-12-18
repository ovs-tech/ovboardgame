// Sau khi build: liệt kê toàn bộ file tĩnh để chơi được khi mất mạng.
// Tên cache đổi theo nội dung nên mỗi release là một cache mới; `cache: 'reload'` để không lấy nhầm file cũ từ HTTP cache.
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

const hash = createHash('sha1');
const urls = walk(root)
  .filter((f) => !f.endsWith('sw.js'))
  .map((f) => {
    hash.update(readFileSync(f));
    return (process.env.BASE_PATH ?? '') + '/' + relative(root, f).split(sep).join('/').replace(/index\.html$/, '');
  });

writeFileSync(
  join(root, 'sw.js'),
  `const VERSION = '${version}';
const CACHE ='ovbg-${hash.digest('hex').slice(0, 10)}';
const URLS = ${JSON.stringify(urls)};
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(URLS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true })).then((hit) => hit || fetch(e.request)));
});
`,
);
console.log(`sw.js: ${urls.length} file`);
