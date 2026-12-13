import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bot } from './bot.ts';
import { rules, variant } from './rules.ts';

test('bộ 32 lá, mỗi vòng thêm một lá tới đủ 5', () => {
  assert.equal(variant.deck.length, 32);
  let s = rules.deal(6, variant.deck);
  for (let round = 1; round <= 4; round++) {
    assert.deepEqual([s.round, s.hands[0]!.length], [round, round + 1]);
    for (let i = 0; i < 6; i++) s = rules.call(s);
  }
  assert.equal(s.over, true);
  assert.equal(s.scores.reduce((a, b) => a + b, 0), 0);
});
test('máy chơi tới hết ván', () => {
  for (const n of [2, 4, 6]) {
    let s = rules.deal(n, [...variant.deck].reverse());
    for (let i = 0; !s.over; i++) {
      assert.ok(i < 100, 'ván bị kẹt');
      const [move, by] = bot(s);
      const next = move === 'raise' ? rules.raise(s, by as number) : move === 'call' ? rules.call(s) : rules.fold(s);
      assert.notEqual(next, s);
      s = next;
    }
  }
});
