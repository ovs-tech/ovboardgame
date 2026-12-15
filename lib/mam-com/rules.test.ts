import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bot } from './bot.ts';
import { deal, pick, trayScore } from './rules.ts';

const same = <T>(a: T[]) => [...a];

test('mâm đủ 4 món và mắm', () => {
  assert.equal(trayScore([0, 1, 2, 3, 4]), 12);
  assert.equal(trayScore([0, 2, 4]), 5);
});
test('máy ăn đủ ba bữa', () => {
  for (const n of [2, 3, 4, 5]) {
    let s = deal(n, same);
    for (let i = 0; !s.over; i++) {
      assert.ok(i < 200, 'ván bị kẹt');
      const next = pick(s, bot(s)[1] as number);
      assert.notEqual(next, s);
      s = next;
    }
    assert.equal(s.round, 3);
  }
});
