import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DECK } from '../cards.ts';
import { compareKeys, evaluate } from '../poker.ts';
import { bot } from './bot.ts';
import { arrange, deal, duel, valid } from './rules.ts';

const card = (rank: number, suit = 0) => (rank - 3) * 4 + suit; // A = 14, 2 = 15
const DEALT = [...DECK].sort((a, b) => ((a * 29) % 53) - ((b * 29) % 53));

test('thứ tự các bộ', () => {
  const wheel = evaluate([card(14), card(15), card(3), card(4), card(5, 1)]);
  const low = evaluate([card(9), card(10), card(11), card(12), card(13, 1)]);
  const top = evaluate([card(10), card(11), card(12), card(13), card(14, 1)]);
  assert.ok(compareKeys(top, wheel) > 0 && compareKeys(wheel, low) > 0);
  assert.equal(evaluate([card(3), card(3, 1), card(3, 2), card(4), card(4, 1)])[0], 6);
  assert.equal(evaluate([card(3), card(4), card(5)])[0], 0); // 3 lá không có sảnh
});
test('binh lủng bị từ chối, máy binh hợp lệ, điểm tổng bằng 0', () => {
  const fresh = deal(4, DEALT);
  let s = fresh;
  const arranged: number[][] = [];
  for (let i = 0; i < 4; i++) {
    const [, seat, cards] = bot(s, () => true)!;
    assert.ok(valid(cards as number[]));
    arranged.push(cards as number[]);
    s = arrange(s, seat as number, cards as number[]);
  }
  assert.ok(s.over);
  assert.equal(s.scores.reduce((x, y) => x + y, 0), 0);
  assert.equal(duel(arranged[0]!, arranged[1]!) + duel(arranged[1]!, arranged[0]!), 0);
  const bad = [...arranged[0]!].reverse();
  assert.equal(valid(bad), false);
  assert.equal(arrange(fresh, 0, bad), fresh);
});
