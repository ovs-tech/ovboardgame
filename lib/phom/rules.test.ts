import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DECK } from '../cards.ts';
import { bot } from './bot.ts';
import { deal, discard, draw, eat, split } from './rules.ts';

const card = (rank: number, suit = 0) => (rank - 3) * 4 + suit; // A = 14, 2 = 15

test('tìm phỏm: A-2-3 được, Q-K-A không', () => {
  assert.equal(split([card(14), card(15), card(3)])!.points, 0);
  assert.equal(split([card(12), card(13), card(14)])!.melds.length, 0);
  assert.equal(split([card(5), card(5, 1), card(5, 2), card(6), card(7)])!.points, 10);
});
test('cây đã ăn phải nằm trong phỏm', () => {
  assert.equal(split([card(5), card(9)], [card(9)]), null);
});
test('máy đánh tới hết ván, không trùng bài, tổng điểm bằng 0', () => {
  for (const n of [2, 3, 4]) {
    for (let seed = 1; seed < 40; seed += 2) {
      let s = deal(n, [...DECK].sort((a, b) => ((a * 29 * seed) % 53) - ((b * 29 * seed) % 53)));
      for (let i = 0; !s.over; i++) {
        assert.ok(i < 80, 'ván bị kẹt');
        const [move, c] = bot(s);
        const next = move === 'draw' ? draw(s) : move === 'eat' ? eat(s) : discard(s, c as number);
        assert.notEqual(next, s);
        s = next;
      }
      const all = [...s.hands.flat(), ...s.discards.flat(), ...s.deck];
      assert.deepEqual([all.length, new Set(all).size], [52, 52]);
      assert.equal(s.scores.reduce((x, y) => x + y, 0), 0);
    }
  }
});
