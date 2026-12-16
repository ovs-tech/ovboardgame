import assert from 'node:assert/strict';
import test from 'node:test';
import { isNew, newFirst } from './shelf.ts';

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
