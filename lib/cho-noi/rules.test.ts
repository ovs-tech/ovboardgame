import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bot } from './bot.ts';
import { CARDS } from './data.ts';
import { deal, options, play, reach, score, type State } from './rules.ts';

const same = <T>(a: T[]) => [...a];
const step = (s: State) => {
  const [, card, a, b] = bot(s) as [string, number, number, number];
  return play(s, card, a, b);
};

test('chèo ghe tối đa hai bến', () => {
  assert.deepEqual(reach(0), [1, 2, 3, 4]);
  const s = deal(2, same);
  assert.equal(play(s, 0, 0, 7), s); // Sóc Trăng quá xa
  const next = play(s, 0, 0, 2);
  assert.equal(next.players[0]!.boats[0], 2);
  assert.equal(next.turn, 1);
});

test('dựng sạp tốn xu và hàng, mỗi bến một sạp mỗi người', () => {
  let s = deal(2, same);
  s = play(s, 1, 0, -1); // Mỹ Tho: trái cây
  const me = s.players[0]!;
  assert.deepEqual(s.stalls[0], [0]);
  assert.equal(me.coins, 5);
  assert.equal(me.goods[2], 0);
  assert.equal(me.hand.includes(1), false);
  assert.equal(me.discard[0], 1);
  s = { ...s, turn: 0, players: s.players.map((p) => ({ ...p, hand: [1, 4, 5, 6, 2, 3, 0], coins: 9, goods: [3, 3, 3, 3] })) };
  assert.deepEqual(options(s, 0, 1), []); // bến đã có sạp của mình
});

test('về bến thu bài và thêm 2 xu', () => {
  let s = deal(2, same);
  s = play(s, 2, -1, -1); // thu hàng khi chưa có sạp: đánh bỏ lá
  assert.equal(s.players[0]!.discard.length, 1);
  s = play({ ...s, turn: 0 }, 4);
  const me = s.players[0]!;
  assert.equal(me.hand.length, 7);
  assert.equal(me.discard.length, 0);
  assert.equal(me.coins, 8);
});

test('mua lá ở chợ bằng hàng', () => {
  let s = deal(2, same);
  const id = s.market[0]!;
  const cost = CARDS[id]!.cost;
  s = { ...s, players: s.players.map((p, i) => (i === 0 ? { ...p, goods: [5, 5, 5, 5] } : p)) };
  const next = play(s, 5, 0, -1);
  assert.ok(next.players[0]!.hand.includes(id));
  cost.forEach((g) => assert.equal(next.players[0]!.goods[g], 4 - cost.filter((x) => x === g).length + 1));
  assert.equal(next.market.length, 5);
  assert.notEqual(next.market[4], id);
});

test('nước sai luật trả về state cũ', () => {
  const s = deal(3, same);
  assert.equal(play(s, 99, 0, 0), s);
  assert.equal(play(s, 7, 0, 0), s); // lá chưa có trên tay
  assert.equal(play(s, 3, 9, -1), s); // loại hàng không có
});

test('máy chơi trọn ván với 2–4 người', () => {
  for (const n of [2, 3, 4]) {
    let s = deal(n, same);
    for (let i = 0; !s.over; i++) {
      assert.ok(i < 400, 'ván bị kẹt');
      const next = step(s);
      assert.notEqual(next, s);
      s = next;
      s.players.forEach((p) => {
        assert.ok(p.coins >= 0 && p.goods.every((g) => g >= 0));
        assert.equal(new Set([...p.hand, ...p.discard]).size, p.hand.length + p.discard.length);
      });
    }
    assert.ok(s.winners.length >= 1);
    assert.ok(s.stalls.flat().length >= n * 2, `máy chỉ dựng ${s.stalls.flat().length} sạp`);
    s.players.forEach((_, p) => assert.ok(score(s, p).total >= 0));
  }
});
