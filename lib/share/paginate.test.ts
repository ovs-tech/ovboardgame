import assert from 'node:assert/strict';
import { test } from 'node:test';
import { paginate } from './paginate.ts';

const block = { chapter: 0 };
const tile = { chapter: 1, tile: true };

test('hết chỗ thì sang trang, khối quá khổ nằm riêng', () => {
  assert.deepEqual(paginate([block, block, block, block], [40, 40, 40, 500], 100, 1), [[0, 1], [2], [3]]);
});

test('sang chương là sang trang, lá bài xếp theo hàng', () => {
  assert.deepEqual(paginate([block, tile, tile, tile], [10, 50, 50, 50], 100, 2), [[0], [1, 2], [3]]);
});

test('tên nhóm không nằm trơ ở cuối trang', () => {
  const title = { chapter: 0, title: true };
  assert.deepEqual(paginate([block, title, block], [60, 20, 50], 100, 1), [[0], [1, 2]]);
});

test('khối riêng trang không chung với khối sau', () => {
  assert.deepEqual(paginate([{ chapter: 0, alone: true }, block], [0, 10], 100, 1), [[0], [1]]);
});
