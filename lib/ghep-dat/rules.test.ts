import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bot } from './bot.ts';
import { deal, edge, feature, place, type Kind, type State } from './rules.ts';
import { TILES } from './tiles.ts';

const same = <T>(a: T[]) => [...a];

test('72 mảnh, ruộng phủ đúng các nửa cạnh không phải thành', () => {
  assert.equal(TILES.reduce((n, t) => n + t.n, 0), 72);
  TILES.forEach((t, tile) => {
    const used = t.farms.flatMap((f) => f.at).sort();
    const want = [0, 1, 2, 3].filter((d) => edge(tile, 0, d) !== 'c').flatMap((d) => [2 * d, 2 * d + 1]);
    assert.deepEqual(used, want, `mảnh ${tile}`);
  });
});
test('thành hai mảnh khép lại được 4 điểm và trả người', () => {
  const start: State = { ...deal(2, same), tile: 4, bag: [4, 4] };
  const next = place(start, 0, -1, 2, { kind: 'c', i: 0 });
  assert.notEqual(next, start);
  assert.deepEqual([next.scores[0], next.supply[0]], [4, 7]);
  assert.equal(feature(next.board, 0, 0, 'c', 0).open, false);
});
test('máy chơi hết túi', () => {
  let seed = 3;
  const shuffle = <T>(a: T[]) => [...a].map((v) => [(seed = (seed * 16807) % 2147483647), v] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  for (const n of [2, 5]) {
    let s = deal(n, shuffle);
    for (let i = 0; !s.over; i++) {
      assert.ok(i < 80, 'ván bị kẹt');
      const [, x, y, rot, claim] = bot(s) as [string, number, number, number, { kind: Kind; i: number } | null];
      const next = place(s, x, y, rot, claim);
      assert.notEqual(next, s);
      s = next;
    }
    assert.equal(s.meeples.length, 0);
    assert.deepEqual(s.supply, Array(n).fill(7));
    assert.ok(Math.max(...s.scores) > 0);
  }
});
