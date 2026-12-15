import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bot } from './bot.ts';
import { CARDS } from './cards.ts';
import { choose, deal, nextAge, pay, science, type State } from './rules.ts';

const same = <T>(a: T[]) => [...a];

test('điểm học thuật', () => {
  assert.equal(science([1, 1, 1], 0), 10);
  assert.equal(science([2, 0, 0], 1), 9);
});
test('mua tài nguyên hàng xóm giá 2, có quán trọ thì 1', () => {
  const s = deal(3, same);
  // Kỳ quan 0, 1, 2 cho gạch, đá, gỗ: người 0 mua đá của người bên phải.
  assert.deepEqual(pay(s, 0, [1]), { left: 0, right: 2 });
  s.players[0]!.built.push(CARDS.find((c) => c.name === 'Quán trọ Đông')!.id);
  assert.deepEqual(pay(s, 0, [1]), { left: 0, right: 1 });
});
test('máy chơi đủ ba thời đại', () => {
  for (const n of [3, 4, 6]) {
    let s: State = deal(n, same);
    for (let i = 0; !s.over; i++) {
      assert.ok(i < 200, 'ván bị kẹt');
      const next = choose(s, bot(s)[1] as any);
      assert.notEqual(next, s);
      s = nextAge(next, same);
    }
    assert.equal(s.age, 3);
    assert.ok(s.players.every((p) => p.coins >= 0));
  }
});
