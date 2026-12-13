import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bot } from './bot.ts';
import { buy, deal, end, fill, sell } from './rules.ts';

let seed = 5;
const roll = () => (seed = (seed * 16807) % 2147483647) % 6 + 1;

test('mua làm giá lên, bán làm giá xuống', () => {
  const s = buy(deal(2, roll), 0);
  assert.deepEqual([s.prices[0], s.coins[0], s.acts], [5, 11, 2]);
  assert.deepEqual([sell(s, 0).prices[0], sell(s, 0).coins[0]], [4, 15]);
});
test('máy buôn đủ 10 ngày', () => {
  for (const n of [2, 4]) {
    let s = deal(n, roll);
    for (let i = 0; !s.over; i++) {
      assert.ok(i < 500, 'ván bị kẹt');
      const [m, a] = bot(s) as [string, number];
      const next = m === 'buy' ? buy(s, a) : m === 'sell' ? sell(s, a) : m === 'fill' ? fill(s, roll, a) : end(s, roll);
      assert.notEqual(next, s);
      s = next;
    }
    assert.equal(s.day, 10);
  }
});
