import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DECK } from '../cards.ts';
import { beats, combo, deal, pass, play } from './rules.ts';

// card(3, 0) = 3♠; hạng 13..14 quy ước A=14, 2=15.
const card = (rank: number, suit = 0) => (rank - 3) * 4 + suit;
const c = (...cards: number[]) => combo(cards)!;

test('nhận diện bộ', () => {
  assert.equal(c(card(3), card(4), card(5)).type, 'straight');
  assert.equal(combo([card(13), card(14), card(15)]), null); // sảnh không có heo
  assert.equal(c(card(3), card(3, 1), card(4), card(4, 1), card(5), card(5, 1)).type, 'pairs');
  assert.equal(combo([card(3), card(4)]), null);
});
test('so bài và chặt', () => {
  const heo = c(card(15, 3));
  const thong3 = c(card(3), card(3, 1), card(4), card(4, 1), card(5), card(5, 1));
  const quy = c(card(6), card(6, 1), card(6, 2), card(6, 3));
  assert.ok(beats(c(card(3, 1)), c(card(3))));
  assert.ok(beats(thong3, heo) && beats(quy, heo) && beats(quy, thong3));
  assert.ok(!beats(thong3, c(card(15), card(15, 1))));
  assert.ok(!beats(c(card(14, 3)), heo));
});
test('ván chơi: mở bằng 3♠, bỏ lượt hết vòng thì người vừa đánh đi tiếp', () => {
  let s = deal(4, DECK);
  assert.equal(s.turn, 0);
  assert.equal(play(s, [s.hands[0]![1]!]), s); // chưa có 3♠
  assert.equal(pass(s), s); // người mở vòng không được bỏ
  s = play(s, [0]);
  s = pass(pass(pass(s)));
  assert.deepEqual([s.turn, s.table], [0, null]);
});
test('đánh tự động tới khi xếp hạng đủ người', () => {
  for (const n of [2, 3, 4]) {
    let s = deal(n, [...DECK].reverse());
    for (let i = 0; !s.over; i++) {
      assert.ok(i < 500, 'ván bị kẹt');
      const hand = s.hands[s.turn]!;
      const card = hand.find((c) => play(s, [c]) !== s);
      s = card === undefined ? pass(s) : play(s, [card]);
    }
    assert.equal(new Set(s.ranking).size, n);
  }
});
