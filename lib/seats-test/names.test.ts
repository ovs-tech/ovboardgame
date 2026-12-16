import assert from 'node:assert/strict';
import { test } from 'node:test';
import { botName, cleanName, seatNames } from '../names';

test('máy tự đặt tên: không trùng, không đổi giữa các lần gọi, vừa 12 chữ', () => {
  for (const seed of ['1', '1700000000000', 'abc']) {
    const all = Array.from({ length: 17 }, (_, i) => botName(seed, i));
    assert.equal(new Set(all).size, 17);
    assert.deepEqual(all, Array.from({ length: 17 }, (_, i) => botName(seed, i)));
    for (const n of all) assert.equal(cleanName(n), n);
  }
});

test('tên từng ghế: tên tự sửa thắng, ghế người để trống, ghế 1 dùng tên của máy', () => {
  const names = seatNames('7', 4, 2, ['', '', '', 'Tí'], 'Vũ');
  assert.equal(names[0], 'Vũ');
  assert.equal(names[1], '');
  assert.equal(names[2], botName('7', 0));
  assert.equal(names[3], 'Tí');
  // ghế máy xoá tên thì lại tự đặt, luôn chừa một người
  assert.equal(seatNames('7', 2, 5, [], '')[0], '');
});
