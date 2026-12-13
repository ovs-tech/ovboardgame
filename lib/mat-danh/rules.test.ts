import assert from 'node:assert/strict';
import { test } from 'node:test';
import { deal, guess, hint, stop } from './rules.ts';
import { POOL } from './words.ts';

const same = <T>(a: T[]) => [...a];

test('9-8-7-1, đoán trúng được đi tiếp, sát thủ là thua', () => {
  assert.ok(POOL.length >= 150);
  let s = deal(same, POOL);
  assert.deepEqual([0, 1, 2, 3].map((c) => s.key.filter((k) => k === c).length), [9, 8, 7, 1]);
  assert.equal(guess(s, 0), s); // chưa có gợi ý
  assert.equal(hint(s, s.words[0]!, 1), s);
  s = hint(s, 'xyz', 2);
  assert.equal(stop(s), s);
  s = guess(s, 0);
  assert.equal(s.team, 0);
  assert.equal(guess(s, s.key.indexOf(3)).winner, 1);
  assert.equal(guess(s, s.key.indexOf(2)).team, 1);
});
