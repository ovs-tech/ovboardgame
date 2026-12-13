import assert from 'node:assert/strict';
import { test } from 'node:test';
import { actor, bot } from './bot.ts';
import { COAST, EDGES, HEXES, neighbours, VERTICES } from './board.ts';
import * as r from './rules.ts';

let seed = 11;
const rand = (n: number) => (seed = (seed * 16807) % 2147483647) % n;
const shuffle = <T>(a: T[]) => {
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
};

test('hình đảo đúng số ô, đỉnh, cạnh', () => {
  assert.deepEqual([HEXES.length, VERTICES.length, EDGES.length, COAST.length], [19, 54, 72, 30]);
});
test('không dựng làng sát nhau, đặt đầu ván xuôi rồi ngược', () => {
  let s = r.deal(3, shuffle);
  const turns = [];
  for (let i = 0; i < 6; i++) {
    turns.push(s.turn);
    s = r.village(s, bot(s)[1] as number);
    assert.ok(neighbours(s.lastVillage).every((v) => r.village({ ...s, phase: 'setup-village' }, v).villages[v] === null));
    s = r.road(s, bot(s)[1] as number);
  }
  assert.deepEqual([turns, s.phase, s.turn], [[0, 1, 2, 2, 1, 0], 'roll', 0]);
});
test('máy chơi tới 10 điểm', () => {
  for (let game = 0; game < 6; game++) {
    let s = r.deal(2 + (game % 3), shuffle);
    for (let i = 0; !s.over; i++) {
      assert.ok(i < 6000, 'ván bị kẹt');
      const [m, a, b] = bot(s) as any[];
      assert.ok(actor(s) >= 0);
      const next = m === 'village' ? r.village(s, a) : m === 'city' ? r.city(s, a) : m === 'road' ? r.road(s, a)
        : m === 'roll' ? r.roll(s, [rand(6) + 1, rand(6) + 1]) : m === 'discard' ? r.discard(s, a, b) : m === 'rob' ? r.rob(s, shuffle, a, b)
        : m === 'useDev' ? r.useDev(s, a) : m === 'buyDev' ? r.buyDev(s) : m === 'bank' ? r.bank(s, a, b) : m === 'cancel' ? r.cancel(s) : r.end(s);
      assert.notEqual(next, s, `${m} ${a} ${b} ${s.phase}`);
      s = next;
    }
    assert.ok(r.points(s, s.winner!) >= 10);
  }
});
