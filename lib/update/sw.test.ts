import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

// Chạy thân service worker thật với cache và mạng giả.
const template = readFileSync(new URL('../../scripts/sw-template.js', import.meta.url), 'utf8');
const sha1 = (text: string) => createHash('sha1').update(text).digest('hex');

type Store = Map<string, Map<string, Response>>;

function fakeCaches(store: Store) {
  const open = async (name: string) => {
    const files = store.get(name) ?? new Map<string, Response>();
    store.set(name, files);
    return {
      put: async (url: string, res: Response) => { files.set(url, res); },
      match: async (url: string) => files.get(url)?.clone(),
    };
  };
  return {
    open,
    keys: async () => [...store.keys()],
    delete: async (name: string) => store.delete(name),
    match: async (url: string) => {
      for (const files of store.values()) if (files.has(url)) return files.get(url)!.clone();
    },
  };
}

/** `files` là nội dung bản mới; `net` trả lời từng lượt tải (mặc định đúng nội dung). */
function worker(files: Record<string, string>, store: Store, net: (url: string, nth: number) => Response | void = () => {}) {
  const fetched: string[] = [];
  const events: Record<string, (e: { waitUntil(p: Promise<unknown>): void }) => void> = {};
  let skipped = false;
  const list = Object.entries(files).map(([url, body]) => [url, sha1(body)]);
  vm.runInNewContext(`const CACHE = 'ovbg-moi'; const FILES = ${JSON.stringify(list)};\n${template}`, {
    caches: fakeCaches(store),
    crypto: globalThis.crypto, Response, AbortSignal, Uint8Array,
    setTimeout: (done: () => void) => done(), // không chờ giữa các lần thử
    fetch: async (url: string) => {
      fetched.push(url);
      return net(url, fetched.filter((u) => u === url).length) ?? new Response(files[url]);
    },
    clients: { claim: async () => {} },
    self: { addEventListener: (n: string, f: (typeof events)[string]) => { events[n] = f; }, skipWaiting: async () => { skipped = true; } },
  });
  const run = (name: string) => new Promise((done, fail) => events[name]({ waitUntil: (p) => { p.then(done, fail); } }));
  const text = async (url: string) => store.get('ovbg-moi')?.get(url)?.clone().text();
  return { run, fetched, text, skipped: () => skipped };
}

const cacheOf = (files: Record<string, string>): Store =>
  new Map([['ovbg-cu', new Map(Object.entries(files).map(([url, body]) => [url, new Response(body)]))]]);

test('chỉ tải file đã đổi, file còn lại chép từ cache cũ', async () => {
  const store = cacheOf({ '/a': 'giữ nguyên', '/b': 'b cũ' });
  const sw = worker({ '/a': 'giữ nguyên', '/b': 'b mới' }, store);
  await sw.run('install');
  assert.deepEqual(sw.fetched, ['/b']);
  assert.equal(await sw.text('/a'), 'giữ nguyên');
  assert.equal(await sw.text('/b'), 'b mới');
  assert.ok(sw.skipped());
  await sw.run('activate');
  assert.deepEqual([...store.keys()], ['ovbg-moi']);
});

test('lỗi 503 thoáng qua thì thử lại', async () => {
  const sw = worker({ '/a': 'a' }, new Map(), (_, nth) => (nth < 3 ? new Response('', { status: 503 }) : undefined));
  await sw.run('install');
  assert.equal(sw.fetched.length, 3);
  assert.equal(await sw.text('/a'), 'a');
});

test('CDN trả file cũ thì không cài, bản đang dùng còn nguyên', async () => {
  const store = cacheOf({ '/a': 'a cũ' });
  const sw = worker({ '/a': 'a mới' }, store, () => new Response('a cũ'));
  await assert.rejects(sw.run('install'), /file cũ/);
  assert.equal(await sw.text('/a'), undefined);
  assert.equal(await store.get('ovbg-cu')!.get('/a')!.clone().text(), 'a cũ');
  assert.ok(!sw.skipped());
});

test('cài dở thì lần sau không tải lại file đã xong', async () => {
  const files = { '/a': 'a', '/b': 'b' };
  const store: Store = new Map();
  const first = worker(files, store, (url) => (url === '/b' ? new Response('', { status: 404 }) : undefined));
  await assert.rejects(first.run('install'), /404/);
  const second = worker(files, store);
  await second.run('install');
  assert.deepEqual(second.fetched, ['/b']);
});
