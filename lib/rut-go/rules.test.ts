import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bot } from './bot.ts';
import { newGame, pull } from './rules.ts';

test('không rút được tầng trên cùng, rút hai thanh cạnh nhau thì đổ', () => {
  let s = newGame(2, 1);
  assert.equal(pull(s, 17, 0, 0), s);
  s = pull(pull(s, 3, 0, 0), 3, 1, 0);
  assert.deepEqual([s.over, s.loser], [true, 1]);
});
test('máy rút tới khi đổ', () => {
  let s = newGame(3, 6);
  for (let i = 0; !s.over; i++) {
    assert.ok(i < 60, 'ván bị kẹt');
    const [, y, x, rough] = bot(s) as [string, number, number, number];
    const next = pull(s, y, x, rough);
    assert.notEqual(next, s);
    s = next;
  }
});
