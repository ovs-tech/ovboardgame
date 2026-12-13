import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bot } from './bot.ts';
import { deal, play, strength } from './rules.ts';

const same = <T>(a: T[]) => [...a];

test('thế trận', () => {
  assert.ok(strength([0, 1, 2]) > strength([8, 17, 26])); // liên tiếp đồng chủng > ba con 9
  assert.ok(strength([0, 9, 18]) > strength([0, 4, 8]));
  assert.ok(strength([0, 4, 8]) > strength([0, 10, 20]));
});
test('hai máy đánh tới hết', () => {
  let s = deal(same);
  for (let i = 0; !s.over; i++) {
    assert.ok(i < 60, 'ván bị kẹt');
    const [, card, at] = bot(s) as [string, number, number];
    const next = play(s, card, at);
    assert.notEqual(next, s);
    s = next;
  }
});
