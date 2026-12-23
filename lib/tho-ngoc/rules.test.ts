import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bot } from './bot.ts';
import { buy, CARDS, deal, give, NOBLES, pass, reserve, take, type State } from './rules.ts';

const same = <T>(a: T[]) => [...a];
const move = (s: State, [m, a]: any[]) =>
  m === 'take' ? take(s, a) : m === 'give' ? give(s, a) : m === 'reserve' ? reserve(s, a) : m === 'buy' ? buy(s, a) : pass(s);

test('đủ 90 thẻ, lấy đá đúng luật', () => {
  assert.equal(CARDS.length, 90);
  assert.equal(NOBLES.length, 10);
  const s = deal(2, same);
  assert.equal(take(s, [0, 0, 1]), s);
  assert.equal(take(s, [0, 1]), s);
  assert.equal(take(s, [0, 0]).players[0]!.gems[0], 2);
});
test('máy chơi tới 15 điểm', () => {
  for (const n of [2, 3, 4]) {
    let s = deal(n, (a) => [...a].sort((x: any, y: any) => ((x * 31) % 97) - ((y * 31) % 97)));
    for (let i = 0; !s.over; i++) {
      assert.ok(i < 1500, 'ván bị kẹt');
      const next = move(s, bot(s));
      assert.notEqual(next, s);
      s = next;
    }
  }
});

test('máy không bỏ lượt khi còn giữ được thẻ: hết đá màu, thẻ gần mua nhất đang ở trên tay', () => {
  const s = deal(3, (l) => l);
  // Thẻ 7 (cần 2 đá) nằm trên tay, gần mua được hơn mọi thẻ trên bàn; ngân hàng chỉ còn đá vàng.
  const stuck = {
    ...s, bank: [0, 0, 0, 0, 0, 5], shown: [[], [], [89]], decks: [[], [], []],
    players: s.players.map((p, i) => (i ? p : { ...p, held: [7] })),
  };
  const [name, id] = bot(stuck);
  assert.equal(name, 'reserve');
  assert.notEqual(reserve(stuck, id as number), stuck);
});
