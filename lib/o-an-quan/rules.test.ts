import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bot } from './bot.ts';
import { newGame, sow, type State, type Step } from './rules.ts';

const total = (s: State) => s.dan.reduce((a, b) => a + b, 0) + s.score.reduce((a, b) => a + b, 0)
  - s.quan.filter((q) => !q).length * 10;

test('nước sai giữ nguyên state', () => {
  const s = newGame();
  assert.equal(sow(s, 7, 1), s); // ô của đối phương
  assert.equal(sow(s, 0, 1), s); // ô quan
});
test('ô trống rồi tới ô có quân thì ăn', () => {
  const s = { ...newGame(), dan: [0, 1, 0, 0, 7, 0, 0, 1, 0, 0, 0, 0] };
  const next = sow(s, 1, 1); // rải 1 vào ô 2, ô 3 trống, ăn ô 4
  assert.deepEqual([next.score[0], next.dan[4], next.turn], [7, 0, 1]);
});
test('quan non chưa được ăn', () => {
  const s = { ...newGame(), dan: [2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0] , turn: 1};
  assert.equal(sow(s, 10, 1).quan[0], true);
});
test('hai máy chơi tới hết ván, không mất quân', () => {
  let s = newGame();
  for (let i = 0; !s.over; i++) {
    assert.ok(i < 500, 'ván bị kẹt');
    const [, from, dir] = bot(s);
    const next = sow(s, from as number, dir as number);
    assert.notEqual(next, s);
    s = next;
    if (!s.over) assert.equal(total(s), 50);
  }
});

test('từng nhịp rải khớp với bàn sau nước đi', () => {
  const steps: Step[] = [];
  const after = sow(newGame(), 3, 1, (s) => steps.push(s));
  assert.equal(steps[0]!.kind, 'pick');
  assert.equal(steps.filter((s) => s.kind === 'drop').length, after.path.length);
  assert.deepEqual(steps.at(-1)!.dan, after.dan);
  assert.deepEqual(steps.at(-1)!.score, after.score);
  assert.deepEqual(after.last, { from: 3, dir: 1 });
});
