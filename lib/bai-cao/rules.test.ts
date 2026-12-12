import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DECK } from '../cards.ts';
import { deal, points, reveal, winners } from './rules.ts';

const card = (rank: number, suit = 0) => (rank - 3) * 4 + suit; // A = 14, 2 = 15

test('tính nút và ba tây', () => {
  assert.equal(points([card(14), card(15), card(5)]), 8);
  assert.equal(points([card(10), card(13), card(9)]), 9);
  assert.equal(points([card(11), card(12), card(13)]), 10);
  assert.deepEqual(winners([[card(3), card(3), card(3)], [card(4), card(4), card(14)]]), [0, 1]);
});
test('lật đủ mọi người thì cộng điểm người thắng', () => {
  let s = deal(3, DECK);
  s = reveal(reveal(s, 2), 0);
  assert.equal(s.over, false);
  assert.equal(reveal(s, 0), s);
  s = reveal(s, 1);
  assert.equal(s.over, true);
  assert.deepEqual(s.scores, [0, 1, 2].map((p) => Number(winners(s.hands).includes(p))));
});
