import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DECK } from '../cards.ts';
import { bot } from './bot.ts';
import { deal, play } from './rules.ts';

test('mở vòng phải đánh ngửa, đè phải cùng chất và lớn hơn', () => {
  let s = deal(2, DECK);
  const [a, b] = [s.hands[0]!, s.hands[1]!];
  assert.equal(play(s, a[0]!, false), s);
  s = play(s, a[0]!, true);
  const other = b.find((c) => (c & 3) !== (a[0]! & 3))!;
  assert.equal(play(s, other, true), s);
  s = play(s, other, false);
  assert.deepEqual([s.trick, s.turn], [2, 0]);
});
test('đánh tới hết ván, tổng điểm bằng 0', () => {
  for (const n of [2, 3, 4, 5, 6]) {
    let s = deal(n, [...DECK].sort((a, b) => ((a * 29) % 53) - ((b * 29) % 53)));
    for (let i = 0; !s.over; i++) {
      assert.ok(i < 40, 'ván bị kẹt');
      const [, card, up] = bot(s);
      const next = play(s, card as number, up as boolean);
      assert.notEqual(next, s);
      s = next;
    }
    assert.equal(s.scores.reduce((x, y) => x + y, 0), 0);
    assert.ok(s.scores[s.winner!]! > 0);
  }
});
