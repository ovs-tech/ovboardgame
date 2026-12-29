import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dropMatch, unfinishedMatches } from './unfinished';

const store = new Map<string, string>();
globalThis.localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
} as Storage;

const games = [{ slug: 'a' }, { slug: 'b' }, { slug: 'c' }];
const keyOf = (slug: string) => `k.${slug}`;
const save = (slug: string, id: string, G: object = {}) => {
  localStorage.setItem(keyOf(slug), JSON.stringify({ id, numPlayers: 2 }));
  localStorage.setItem(`${keyOf(slug)}_state`, JSON.stringify([[id, { G, ctx: {} }]]));
};

test('liệt kê ván còn dở, ván mở gần nhất trước, bỏ qua ván đã xong', () => {
  store.clear();
  save('a', '100');
  save('b', '200');
  save('c', '300', { over: true });
  assert.deepEqual(unfinishedMatches(games, keyOf).map((u) => u.game.slug), ['b', 'a']);
});

test('bỏ ván xoá sạch dữ liệu của ván đó, không đụng ván khác', () => {
  store.clear();
  save('a', '100');
  save('b', '200');
  localStorage.setItem('k.a.ten', '{}');
  dropMatch('k.a');
  assert.deepEqual([...store.keys()].sort(), ['k.b', 'k.b_state']);
});
