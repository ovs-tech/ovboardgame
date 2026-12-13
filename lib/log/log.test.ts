import assert from 'node:assert/strict';
import { test } from 'node:test';
import { append } from './log.ts';

test('nhật ký nối phần mới, không lặp đoạn đã có', () => {
  let h = append([], ['a', 'b']);
  h = append(h, ['b', 'c']); // cửa sổ trượt
  assert.deepEqual(h, ['a', 'b', 'c']);
  assert.equal(append(h, ['c']), h); // không có gì mới
  assert.deepEqual(append(h, ['x', 'y']), ['a', 'b', 'c', 'x', 'y']); // thay cả lượt
});
