import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bot } from './bot.ts';
import { buy, deal, done, place, reveal, view, type Action, type State } from './rules.ts';

const same = <T>(a: T[]) => [...a];

test('đặt thợ phải đúng dấu hiệu và ô còn trống', () => {
  const s = deal(2, same);
  const card = s.players[0]!.hand[0]!; // không xáo: lá 0 (Thợ cày, dấu Ruộng)
  assert.equal(place(s, same, { card, space: 4 }), s); // sai dấu
  const n = place(s, same, { card, space: 0 });
  assert.notEqual(n, s);
  assert.equal(n.board[0], 0);
  assert.equal(n.turn, 1);
  assert.equal(n.players[0]!.gao, 1 + 2 + 1);
});

test('lộ bài thành lực mua, mua bài vào chồng bỏ', () => {
  let s = deal(2, same);
  s = reveal(s);
  assert.equal(s.phase, 'buy');
  assert.ok(s.players[0]!.power > 0);
  const slot = s.market.findIndex((id) => id >= 4 && id <= 5);
  const bought = buy(s, same, slot);
  assert.notEqual(bought, s);
  assert.equal(bought.players[0]!.discard.length, 1);
  assert.equal(done(s, same).turn, 1);
});

test('người khác không thấy bài trên tay và chồng bài chợ', () => {
  const v = view(deal(3, same), 1);
  assert.ok(v.players[0]!.hand.every((x) => x < 0) && v.players[2]!.deck.every((x) => x < 0));
  assert.ok(v.players[1]!.hand.every((x) => x >= 0) && v.pile.every((x) => x < 0));
});

test('máy chơi đủ tám vòng', () => {
  for (const n of [2, 3, 4]) {
    let s: State = deal(n, same);
    for (let i = 0; !s.over; i++) {
      assert.ok(i < 2000, 'ván bị kẹt');
      const [move, arg] = bot(s) as [string, unknown];
      const next = move === 'place' ? place(s, same, arg as Action) : move === 'buy' ? buy(s, same, arg as number) : move === 'done' ? done(s, same) : reveal(s);
      assert.notEqual(next, s);
      s = next;
    }
    assert.ok(s.winners.length >= 1 && s.round <= 8);
  }
});
