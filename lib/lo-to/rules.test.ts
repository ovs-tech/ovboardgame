import assert from 'node:assert/strict';
import { test } from 'node:test';
import { call, deal, kinh, mark, rows } from './rules.ts';

const same = <T>(a: T[]) => [...a];

test('tờ dò có 3 hàng, mỗi hàng 5 số', () => {
  const s = deal(2, same);
  assert.deepEqual(rows(s.tickets[0]!).map((r) => r.length), [5, 5, 5]);
});
test('đánh đủ một hàng mới kinh được', () => {
  let s = deal(2, same);
  assert.equal(mark(s, 0, 1), s); // chưa xổ
  assert.equal(kinh(s, 0).fouls[0], 1);
  while (s.bag.length) s = call(s);
  for (const n of rows(s.tickets[1]!)[0]!) s = mark(s, 1, n);
  s = kinh(s, 1);
  assert.deepEqual([s.over, s.winner], [true, 1]);
});
