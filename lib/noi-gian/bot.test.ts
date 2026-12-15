import assert from 'node:assert/strict';
import { test } from 'node:test';
import { brain } from './bot.ts';
import { deal, play, pick, propose, ready, vote, view, type State } from './rules.ts';

const shuffle = <T>(list: T[], seed: { n: number }) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    seed.n = (seed.n * 48271) % 2147483647;
    const j = seed.n % (i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
};

/** Cả bàn là máy, mỗi nước tính trên đúng phần bàn ghế đó thấy. */
function playOut(players: number, seed: number): State {
  const rnd = { n: seed };
  let s = deal(players, (l) => shuffle(l, rnd));
  for (let i = 0; !s.over; i++) {
    assert.ok(i < 400, 'ván kẹt');
    let moved = false;
    for (let seat = 0; seat < players && !moved; seat++) {
      const move = brain(view(s, seat), (p) => p === seat);
      if (!move) continue;
      const [name, ...args] = move;
      const next = name === 'ready' ? ready(s, args[0] as number)
        : name === 'pick' ? pick(s, args[0] as number)
        : name === 'propose' ? propose(s)
        : name === 'vote' ? vote(s, args[0] as number, args[1] as boolean)
        : play(s, args[0] as number, args[1] as boolean);
      assert.notEqual(next, s, `${name} bị từ chối`);
      s = next;
      moved = true;
    }
    assert.ok(moved, 'không ai đi được');
  }
  return s;
}

test('cả bàn là máy: mọi cỡ bàn đều chơi hết ván', () => {
  for (let players = 5; players <= 10; players++) {
    const wins = { ta: 0, gian: 0 };
    for (let seed = 1; seed <= 40; seed++) wins[playOut(players, seed * 7919)!.winner!]++;
    // Hai phe đều thắng được, không phe nào áp đảo hoàn toàn.
    assert.ok(wins.ta >= 4 && wins.gian >= 4, `${players} người: ${JSON.stringify(wins)}`);
  }
});

test('máy chỉ dùng phần bàn mình thấy: phe ta không nhìn được vai người khác', () => {
  const s = deal(6, (l) => l);
  const loyal = s.roles.findIndex((r) => r === 'ta');
  const seen = view(s, loyal);
  assert.ok(seen.roles.every((r, p) => p === loyal || r === 'an'));
});
