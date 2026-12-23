import assert from 'node:assert/strict';
import test from 'node:test';
import { changes } from './changes.ts';

test('điểm, xu và mạng đổi thì báo đúng ghế', () => {
  assert.deepEqual(changes({ scores: [0, 0] }, { scores: [0, 3] }), [{ seat: 1, what: 'score', n: 3 }]);
  assert.deepEqual(changes({ players: [{ coins: 5, life: 4 }] }, { players: [{ coins: 2, life: 3 }] }), [
    { seat: 0, what: 'coin', n: -3 },
    { seat: 0, what: 'life', n: -1 },
  ]);
});

test('hết mạng, bị loại, làm đổ tháp', () => {
  assert.deepEqual(changes({ players: [{ life: 1 }] }, { players: [{ life: 0 }] }), [{ seat: 0, what: 'out', n: -1 }]);
  assert.deepEqual(changes({ alive: [true, true] }, { alive: [true, false] }), [{ seat: 1, what: 'out', n: 0 }]);
  assert.deepEqual(changes({ players: 2, loser: null }, { players: 2, loser: 0 }), [{ seat: 0, what: 'out', n: 0 }]);
});

test('ván mới và thế không đổi thì không báo', () => {
  assert.deepEqual(changes({ over: true, scores: [9] }, { over: false, scores: [0] }), []);
  assert.deepEqual(changes({ scores: [1] }, { scores: [1] }), []);
});

test('mật thám: chỉ báo khi có thẻ bị lộ, úp thêm thẻ thì không', () => {
  const tile = (shown: boolean) => ({ card: 0, shown });
  const hands = [[tile(false), tile(false)], [tile(false)]];
  assert.deepEqual(changes({ hands }, { hands: [[...hands[0]!, tile(false)], hands[1]] }), []);
  assert.deepEqual(changes({ hands }, { hands: [[...hands[0]!, tile(true)], hands[1]] }), [{ seat: 0, what: 'reveal', n: 1 }]);
  assert.deepEqual(changes({ hands }, { hands: [hands[0], [tile(true)]] }), [
    { seat: 1, what: 'reveal', n: 1 },
    { seat: 1, what: 'out', n: 0 },
  ]);
});

test('phá sản là bị loại', () => {
  assert.deepEqual(changes({ out: [false, false] }, { out: [true, false] }), [{ seat: 0, what: 'out', n: 0 }]);
});
