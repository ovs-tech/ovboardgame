import assert from 'node:assert/strict';
import test from 'node:test';
import { advance, track } from './events.ts';
import { draw, play, view, type State } from './rules.ts';

const same = <T>(list: T[]) => [...list];
// Đỏ: lá số n là 2n-1; lá mất lượt 19, rút hai 23.
const base: State = {
  hands: [[1, 19, 23], [3, 5, 7], [9, 11, 13]], deck: [27, 29, 31, 33], pile: [15], color: 0,
  turn: 0, dir: 1, drawn: null, called: [false, false, false], exposed: null, winner: null, over: false,
};

test('đánh lá rút hai: ghi người đánh và người bị rút, kể cả trên bàn đã che', () => {
  const after = play(base, same, 23);
  const t = advance(track(view(base, 2)), view(after, 2));
  assert.deepEqual(t.said, [{ kind: 'play', card: 23, color: 0 }, { kind: 'draw', n: 2, why: 'penalty' }, null]);
  assert.equal(t.by[23], 0);
  assert.deepEqual(t.draws, [{ seat: 1, n: 2, after: true }]);
});

test('mất lượt được ghi, nhãn giữ tới lượt sau của người đó', () => {
  const skipped = play(base, same, 19);
  const t = advance(track(base), skipped);
  assert.deepEqual(t.said[1], { kind: 'skip' });
  assert.equal(skipped.turn, 2);
  const u = advance(t, draw(skipped, same));
  assert.deepEqual(u.said[1], { kind: 'skip' });
  assert.deepEqual(u.said[2], { kind: 'draw', n: 1, why: 'turn' });
});
