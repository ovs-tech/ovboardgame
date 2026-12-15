import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bot } from './bot.ts';
import { DECK } from './cards.ts';
import { deal, distance, end, heal, play, respond, type State } from './rules.ts';

let seed = 7;
const rand = (n: number) => (seed = (seed * 16807) % 2147483647) % n;
const shuffle = <T>(a: T[]) => {
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
};

test('đủ 80 lá và Cảnh trưởng đi trước', () => {
  assert.equal(DECK.length, 80);
  const s = deal(5, shuffle);
  assert.equal(s.players[s.turn]!.role, 'canhsat');
  assert.equal(distance(s, 0, 0 + 1) >= 1, true);
});
test('máy bắn nhau tới khi có phe thắng', () => {
  for (let game = 0; game < 60; game++) {
    let s: State = deal(4 + (game % 4), shuffle);
    for (let i = 0; !s.over; i++) {
      assert.ok(i < 3000, 'ván bị kẹt');
      const [m, a, b, c] = bot(s) as any[];
      const next = m === 'play' ? play(s, shuffle, a, b, c) : m === 'respond' ? respond(s, shuffle, a) : m === 'end' ? end(s, shuffle, a) : heal(s, shuffle, a);
      assert.notEqual(next, s, `${m} ${a} ${b}`);
      s = next;
    }
  }
});
