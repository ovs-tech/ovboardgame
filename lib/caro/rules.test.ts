import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bot } from './bot.ts';
import { newGame, place, SIZE } from './rules.ts';

const at = (x: number, y: number) => y * SIZE + x;

test('năm quân liền hàng thì thắng', () => {
  let s = newGame();
  for (let i = 0; i < 4; i++) {
    s = place(s, at(i, 0));
    s = place(s, at(i, 5));
  }
  assert.ok(!s.over);
  s = place(s, at(4, 0));
  assert.ok(s.over);
  assert.equal(s.winner, 0);
  assert.deepEqual(s.line, [0, 1, 2, 3, 4]);
});
test('đường chéo và ô đã đánh', () => {
  let s = newGame();
  for (let i = 0; i < 4; i++) {
    s = place(s, at(i, i));
    s = place(s, at(i + 5, 0));
  }
  assert.equal(place(s, at(0, 0)), s);
  s = place(s, at(4, 4));
  assert.equal(s.winner, 0);
});
test('hai máy đánh tới hết ván', () => {
  let s = newGame();
  for (let i = 0; !s.over; i++) {
    assert.ok(i < SIZE * SIZE, 'ván bị kẹt');
    const next = place(s, bot(s)[1] as number);
    assert.notEqual(next, s);
    s = next;
  }
});
test('máy chặn bốn quân của đối thủ', () => {
  let s = newGame();
  for (let i = 0; i < 4; i++) {
    s = place(s, at(3 + i, 7));
    if (i < 3) s = place(s, at(3 + i, 3));
  }
  // Ghế 1 phải chặn một trong hai đầu hàng của ghế 0.
  assert.ok([at(2, 7), at(7, 7)].includes(bot(s)[1] as number));
});
