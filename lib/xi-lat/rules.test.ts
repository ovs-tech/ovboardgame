import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DECK } from '../cards.ts';
import { compare, deal, hit, points, rank, stand } from './rules.ts';

const card = (rank: number, suit = 0) => (rank - 3) * 4 + suit; // A = 14, 2 = 15

test('tính điểm và tay đặc biệt', () => {
  assert.equal(points([card(14), card(9)]), 20);
  assert.equal(points([card(14), card(5), card(5, 1)]), 21);
  assert.equal(points([card(15), card(13), card(12)]), 22);
  assert.equal(rank([card(14), card(14, 1)])[0], 4);
  assert.equal(rank([card(14), card(13)])[0], 3);
  assert.equal(compare([card(3), card(4), card(3, 1), card(4, 1), card(5)], [card(13), card(12)]), 1);
});
test('ván chơi tới khi tính điểm, tổng điểm luôn bằng 0', () => {
  for (const n of [2, 3, 4]) {
    let s = deal(n, DECK);
    for (let i = 0; !s.over; i++) {
      assert.ok(i < 40, 'ván bị kẹt');
      const next = stand(s);
      s = next === s ? hit(s) : next;
    }
    assert.equal(s.scores.reduce((a, b) => a + b, 0), 0);
  }
});
test('chia xong thì người sau nhà cái được đi, cái đi cuối', () => {
  let s = deal(3, DECK);
  assert.deepEqual([s.over, s.turn], [false, 1]);
  assert.equal(stand(s), s); // chưa đủ 16
  while (!s.over && s.turn === 1) s = stand(s) === s ? hit(s) : stand(s);
  assert.equal(s.turn, 2);
});
