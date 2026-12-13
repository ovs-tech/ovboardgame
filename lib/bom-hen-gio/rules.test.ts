import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bot } from './bot.ts';
import { deal, draw, give, nope, place, play, resolve, type State } from './rules.ts';

const same = <T>(a: T[]) => [...a];

test('chặn thì lá bài mất tác dụng, chặn lại thì có', () => {
  let s: State = { ...deal(3, same), hands: [['ne'], ['chan'], ['chan']] };
  s = nope(play(s, 'ne'), 1);
  assert.equal(resolve(s, same).turn, 0);
  assert.equal(resolve(nope(s, 2), same).turn, 1);
});
test('ép lượt: người sau rút hai lần', () => {
  let s: State = { ...deal(3, same), hands: [['ep'], [], []] };
  s = resolve(play(s, 'ep'), same);
  assert.deepEqual([s.turn, s.owed], [1, 2]);
});
test('máy chơi tới khi còn một người', () => {
  for (const n of [2, 3, 5]) {
    let s = deal(n, (a) => [...a].reverse());
    for (let i = 0; !s.over; i++) {
      assert.ok(i < 300, 'ván bị kẹt');
      const [m, a, b, c, d] = bot(s) as any[];
      const next = m === 'give' ? give(s, a) : m === 'place' ? place(s, 0) : m === 'resolve' ? resolve(s, same) : m === 'play' ? play(s, a, b, c, d) : draw(s);
      assert.notEqual(next, s);
      s = next;
    }
  }
});
