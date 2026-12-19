// Phần thân service worker. `scripts/make-sw.mjs` chèn VERSION, CACHE và FILES ([đường dẫn, sha1]) lên đầu.
// Bản mới chỉ được cài khi đủ mọi file và file nào cũng đúng mã hash; thiếu thì bản đang dùng vẫn nguyên.
const PARALLEL = 6;
const TRIES = 3;

async function sha1(res) {
  const digest = await crypto.subtle.digest('SHA-1', await res.clone().arrayBuffer());
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

// Lấy lại từ cache đang có (bản cũ, hoặc lần cài dở trước đó); không có mới tải.
async function load(url, hash) {
  const old = await caches.match(url);
  if (old && (await sha1(old)) === hash) return old;
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { cache: 'reload', signal: AbortSignal.timeout(30000) });
      if (!res.ok) throw new Error(`${res.status} ${url}`);
      // CDN có thể còn giữ file của bản trước: khác mã thì không nhận.
      if ((await sha1(res)) !== hash) throw new Error(`file cũ ${url}`);
      // Dựng lại để bỏ cờ redirected, trình duyệt không cho dùng phản hồi đó khi mở trang.
      return new Response(await res.arrayBuffer(), { status: 200, headers: res.headers });
    } catch (error) {
      if (i === TRIES) throw error;
      await new Promise((done) => setTimeout(done, i * 1000));
    }
  }
}

async function install() {
  const cache = await caches.open(CACHE);
  let next = 0;
  let failed = null;
  // Một file hỏng thì ngừng nhận việc mới nhưng chờ các file đang tải cất xong, lần sau khỏi tải lại.
  await Promise.all(Array.from({ length: PARALLEL }, async () => {
    while (!failed && next < FILES.length) {
      const [url, hash] = FILES[next++];
      try { await cache.put(url, await load(url, hash)); } catch (error) { failed = error; }
    }
  }));
  if (failed) throw failed;
  await self.skipWaiting();
}

self.addEventListener('install', (e) => e.waitUntil(install()));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('ovbg-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true })).then((hit) => hit || fetch(e.request)));
});
