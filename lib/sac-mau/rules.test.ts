import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bot } from './bot.ts';
import { catchOut, deal, draw, keep, play, shout, valueOf, WILD4, type State } from './rules.ts';

const same = <T>(a: T[]) => [...a];

test('đếm đủ các loại lá', () => {
  assert.equal(valueOf(0), 0);
  assert.equal(valueOf(24), 12);
  assert.equal(valueOf(104), WILD4);
});
test('quên hô thì bị bắt, rút 2', () => {
  let s: State = { ...deal(2, same), hands: [[1, 3], [30, 31]], pile: [2], color: 0 };
  s = play(s, same, 1);
  assert.equal(s.exposed, 0);
  assert.equal(catchOut(s, same).hands[0]!.length, 3);
});
test('máy chơi hết ván', () => {
  for (const n of [2, 4, 6]) {
    let s = deal(n, (a) => [...a].sort((x: any, y: any) => ((x * 37) % 109) - ((y * 37) % 109)));
    for (let i = 0; !s.over; i++) {
      assert.ok(i < 2000, 'ván bị kẹt');
      const [m, a, b] = bot(s) as [string, number, number];
      const next = m === 'play' ? play(s, same, a, b) : m === 'draw' ? draw(s, same) : m === 'keep' ? keep(s) : shout(s, a);
      assert.notEqual(next, s);
      s = next;
    }
  }
});
