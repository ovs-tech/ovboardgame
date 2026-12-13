import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DECK } from '../cards.ts';
import { threeName } from '../three.ts';
import { deal, reveal, winners } from './rules.ts';

const card = (rank: number, suit = 0) => (rank - 3) * 4 + suit; // A = 14, 2 = 15

test('sáp > liêng > ba tây > nút', () => {
  assert.equal(threeName([card(14), card(15), card(5)]), '8 nút');
  assert.equal(threeName([card(14), card(15), card(3)]), 'Liêng');
  assert.equal(threeName([card(11), card(11, 1), card(13)]), 'Ba tây');
  const sap = [card(3), card(3, 1), card(3, 2)];
  const lieng = [card(12), card(13), card(14)];
  const baTay = [card(11), card(11, 1), card(13)];
  const chin = [card(4), card(4, 1), card(14)];
  assert.deepEqual(winners([chin, baTay, lieng, sap]), [3]);
  assert.deepEqual(winners([chin, baTay, lieng]), [2]);
  assert.deepEqual(winners([chin, baTay]), [1]);
  assert.deepEqual(winners([chin, [card(5), card(3), card(14, 1)]]), [0, 1]);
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
