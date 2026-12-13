import assert from 'node:assert/strict';
import { test } from 'node:test';
import { toCall, type State } from '../betting.ts';
import { bot } from './bot.ts';
import { rules, variant } from './rules.ts';

const sum = (s: State) => s.scores.reduce((a, b) => a + b, 0);

test('tố xong người khác phải theo, úp hết thì người còn lại ăn', () => {
  let s = rules.deal(3, variant.deck);
  s = rules.raise(s, 5);
  assert.equal(toCall(s), 5);
  s = rules.fold(rules.fold(s));
  assert.deepEqual([s.over, s.winners, s.scores], [true, [0], [2, -1, -1]]);
});
test('theo đủ thì so bài, tổng điểm bằng 0', () => {
  let s = rules.deal(4, variant.deck);
  for (let i = 0; i < 4; i++) s = rules.call(s);
  assert.equal(s.over, true);
  assert.equal(sum(s), 0);
});
test('máy chơi tới hết ván', () => {
  let s = rules.deal(6, [...variant.deck].reverse());
  for (let i = 0; !s.over; i++) {
    assert.ok(i < 40, 'ván bị kẹt');
    const [move, by] = bot(s);
    s = move === 'raise' ? rules.raise(s, by as number) : move === 'call' ? rules.call(s) : rules.fold(s);
  }
  assert.equal(sum(s), 0);
});
