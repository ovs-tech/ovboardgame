import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bot } from './bot.ts';
import { deal, take } from './rules.ts';

const same = <T>(a: T[]) => [...a];

test('số đĩa theo số người, máy chơi hết ván', () => {
  for (const n of [2, 3, 4]) {
    let s = deal(n, same);
    assert.equal(s.factories.length, n * 2 + 1);
    for (let i = 0; !s.over; i++) {
      assert.ok(i < 2000, 'ván bị kẹt');
      const [, from, color, row] = bot(s) as [string, number, number, number];
      const next = take(s, same, from, color, row);
      assert.notEqual(next, s);
      s = next;
    }
    assert.ok(s.winners.length && s.boards[s.winners[0]!]!.score > 0);
  }
});
