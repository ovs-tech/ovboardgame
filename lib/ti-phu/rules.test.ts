import assert from 'node:assert/strict';
import { test } from 'node:test';
import { decide, move, newGame, rent, roll, SALARY, SQUARES, START_MONEY } from './rules.ts';

test('bàn 28 ô', () => assert.equal(SQUARES.length, 28));
test('mua đất, người sau rơi vào thì trả tiền thuê', () => {
  let s = move(roll(newGame(2), [1, 1]), 0); // Cần Thơ
  assert.equal(s.phase, 'buy');
  s = decide(s, true);
  assert.deepEqual([s.turn, s.owner[2], s.money[0]], [1, 0, START_MONEY - 70]);
  s = move(roll(s, [1, 1]), 0);
  assert.deepEqual([s.turn, s.money[1], s.money[0]], [0, START_MONEY - 14, START_MONEY - 70 + 14]);
  assert.equal(rent(s, 2), 14);
});
test('qua Xuất phát nhận lương', () => {
  const s = move(roll({ ...newGame(2), pos: [26, 0] }, [1, 1]), 0);
  assert.equal(s.money[0], START_MONEY + SALARY);
});
test('không đủ tiền thì phá sản và người còn lại thắng', () => {
  const s = move(roll({ ...newGame(2), money: [10, 500] }, [6, 7]), 0); // ô thuế
  assert.deepEqual([s.over, s.winner], [true, 1]);
});
test('ván luôn kết thúc', () => {
  for (const n of [2, 3, 4]) {
    let s = newGame(n);
    for (let i = 0; !s.over; i++) {
      assert.ok(i < 1000, 'ván bị kẹt');
      if (s.phase === 'roll') s = roll(s, [1 + (i % 6), 1 + ((i * 7) % 5)]);
      else if (s.phase === 'move') s = move(s, i);
      else s = decide(s, true);
    }
    assert.notEqual(s.winner, null);
  }
});
