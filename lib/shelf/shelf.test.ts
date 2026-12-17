import assert from 'node:assert/strict';
import test from 'node:test';
import { arrange, DEFAULT_VIEW, isNew, newFirst, toggleFav } from './shelf.ts';

const now = new Date('2026-12-16T12:00:00Z');

test('mới trong 30 ngày', () => {
  assert.equal(isNew('2026-12-15', now), true);
  assert.equal(isNew('2026-11-01', now), false);
  assert.equal(isNew(undefined, now), false);
});

test('game mới lên đầu, còn lại giữ thứ tự', () => {
  const games = [{ slug: 'a' }, { slug: 'b', added: '2026-12-01' }, { slug: 'c' }, { slug: 'd', added: '2026-12-15' }, { slug: 'e', added: '2026-01-01' }];
  assert.deepEqual(newFirst(games, now).map((g) => g.slug), ['d', 'b', 'a', 'c', 'e']);
});

const shelf = [{ slug: 'a' }, { slug: 'b', added: '2026-12-01' }, { slug: 'c' }, { slug: 'd' }];
const slugs = (v: Parameters<typeof arrange>[2], last = {}, open: string[] = []) =>
  arrange(shelf, now, v, last, new Set(open)).map((g) => g.slug);

test('kệ: mặc định mới nhất, hộp yêu thích được ghim lên đầu', () => {
  assert.deepEqual(slugs(DEFAULT_VIEW), ['b', 'a', 'c', 'd']);
  assert.deepEqual(slugs(toggleFav(DEFAULT_VIEW, 'd')), ['d', 'b', 'a', 'c']);
});

test('kệ: chỉ yêu thích, chỉ ván dở, bỏ yêu thích', () => {
  const v = toggleFav(toggleFav(DEFAULT_VIEW, 'c'), 'a');
  assert.deepEqual(slugs({ ...v, show: 'fav' }), ['a', 'c']);
  assert.deepEqual(slugs({ ...v, show: 'open' }, {}, ['d', 'b']), ['b', 'd']);
  assert.deepEqual(toggleFav(v, 'c').fav, ['a']);
});

test('kệ: xếp theo mới chơi, chưa chơi thì giữ thứ tự cũ', () => {
  assert.deepEqual(slugs({ ...DEFAULT_VIEW, sort: 'recent' }, { c: 5, d: 9 }), ['d', 'c', 'b', 'a']);
});
