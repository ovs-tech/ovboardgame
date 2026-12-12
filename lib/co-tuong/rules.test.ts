import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advance, legalMoves, newGame, play, type State } from './rules.ts';

const perft = (s: State, depth: number): number =>
  depth === 0 ? 1 : legalMoves(s).reduce((n, m) => n + perft(advance(s, m), depth - 1), 0);

test('perft thế đầu ván', () => {
  assert.equal(perft(newGame(), 1), 44);
  assert.equal(perft(newGame(), 2), 1920);
  assert.equal(perft(newGame(), 3), 79666);
});
test('nước sai luật trả về state cũ', () => {
  const s = newGame();
  assert.equal(play(s, 0, 9), s); // đỏ đi trước, không được đi quân đen
});
