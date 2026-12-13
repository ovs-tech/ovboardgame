import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bot } from './bot.ts';
import { bid, deal, play, winnerOf } from './rules.ts';

const same = <T>(a: T[]) => [...a];

test('đèn chủ thắng chất dẫn, người đoán cuối bị chặn', () => {
  assert.equal(winnerOf([{ card: 12, by: 0 }, { card: 13, by: 1 }], 14), 1);
  let s = deal(2, same);
  s = bid(s, 0);
  assert.equal(bid(s, 1), s);
  assert.notEqual(bid(s, 0), s);
});
test('máy chơi đủ 7 đêm', () => {
  for (const n of [2, 4, 6]) {
    let s = deal(n, same);
    for (let i = 0; !s.over; i++) {
      assert.ok(i < 400, 'ván bị kẹt');
      const [m, a] = bot(s) as [string, number];
      const next = m === 'bid' ? bid(s, a) : play(s, same, a);
      assert.notEqual(next, s);
      s = next;
    }
    assert.equal(s.night, 7);
  }
});
