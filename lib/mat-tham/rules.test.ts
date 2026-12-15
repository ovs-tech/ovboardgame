import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bot } from './bot.ts';
import { deal, guess, numberOf, stop } from './rules.ts';

const same = <T>(a: T[]) => [...a];

test('đoán trật thì thẻ vừa rút bị lật', () => {
  const s = guess(deal(2, same), 1, 0, 11);
  assert.equal(s.turn, 1);
  assert.equal(s.hands[0]!.filter((t) => t.shown).length, 1);
});
test('đoán trúng được thôi', () => {
  let s = deal(2, same);
  assert.equal(stop(s), s);
  s = guess(s, 1, 0, numberOf(s.hands[1]![0]!.card));
  assert.equal(stop(s).turn, 1);
});
test('máy đoán tới khi còn một người', () => {
  for (const n of [2, 3, 4]) {
    let s = deal(n, (a) => [...a].sort((x: any, y: any) => ((x * 7) % 25) - ((y * 7) % 25)));
    for (let i = 0; !s.over; i++) {
      assert.ok(i < 500, 'ván bị kẹt');
      const [m, a, b, c] = bot(s) as [string, number, number, number];
      const next = m === 'guess' ? guess(s, a, b, c) : stop(s);
      assert.notEqual(next, s);
      s = next;
    }
  }
});
