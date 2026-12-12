import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advance, legalMoves, newGame, play, type State } from './rules.ts';

const perft = (s: State, depth: number): number =>
  depth === 0 ? 1 : legalMoves(s).reduce((n, m) => n + perft(advance(s, m), depth - 1), 0);

// Số thế cờ chuẩn đã công bố: lệch là sinh nước sai.
test('perft thế đầu ván', () => assert.equal(perft(newGame(), 3), 8902));
test('perft Kiwipete: nhập thành, bắt qua đường, phong cấp', () => {
  const s = newGame('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R');
  assert.equal(perft(s, 3), 97862);
});
test('chiếu hết nhanh nhất', () => {
  let s = newGame();
  for (const [from, to] of [[53, 45], [12, 28], [54, 38], [3, 39]]) s = play(s, from!, to!);
  assert.deepEqual([s.over, s.winner], [true, 1]);
});
