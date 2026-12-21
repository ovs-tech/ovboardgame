import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bot } from './bot.ts';
import * as r from './rules.ts';

let seed = 5;
const rand = (n: number) => (seed = (seed * 16807) % 2147483647) % n;
const shuffle = <T>(a: T[]) => {
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
};
const set = (s: r.State, p: number, change: Partial<r.Player>): r.State => ({ ...s, players: s.players.map((q, i) => (i === p ? { ...q, ...change } : q)) });

test('bàn 19 ô, mỗi ô có đúng láng giềng, bản mỗi người một ô', () => {
  assert.equal(r.NEIGH.length, 19);
  assert.deepEqual([r.NEIGH[r.CENTER]!.length, r.NEIGH[0]!.length], [6, 3]);
  const s = r.deal(4, shuffle);
  assert.equal(s.terrain.filter((t) => t === r.HOME).length, 4);
  assert.equal(s.terrain[r.CENTER], r.PEAK);
});
test('không được chọn lại cột lượt trước', () => {
  let s = r.pick(r.deal(2, shuffle), 1);
  s = r.end(r.end(s)); // người kia chọn cột chưa chọn thì mới tới lượt
  assert.equal(s.turn, 1);
  s = r.end(r.pick(s, 2));
  assert.equal(s.turn, 0);
  assert.equal(r.pick(s, 1), s);
  assert.notEqual(r.pick(s, 0), s);
});
test('thủ lĩnh vào ô thợ địch thì thợ chạy về; thợ không vào ô có quân địch', () => {
  let s = r.pick(r.deal(2, shuffle), 0);
  const h = r.NEIGH[s.players[0]!.leader]![0]!;
  s = set(s, 1, { workers: [h, h] });
  assert.equal(r.go(s, 1, h), s);
  const next = r.go(s, 0, h);
  assert.equal(next.players[0]!.leader, h);
  assert.deepEqual(next.players[1]!.workers, [s.homes[1], s.homes[1]]);
});
test('đánh nhau: tổng sức và bài, hoà thì bên giữ thắng, bên thua về bản', () => {
  let s = r.pick(r.deal(2, shuffle), 0);
  const h = r.NEIGH[s.players[0]!.leader]![0]!;
  s = set(set(s, 1, { leader: h, suc: 4, cards: [3] }), 0, { suc: 4, cards: [1, 2] });
  let fight = r.go(s, 0, h);
  assert.equal(fight.phase, 'attack');
  assert.equal(r.actor(fight), 0);
  assert.equal(r.fight(fight, 9, 0), fight); // quá sức
  fight = r.fight(fight, 3, 2);
  assert.equal(r.actor(fight), 1);
  const tie = r.defend(fight, 2, 3);
  assert.deepEqual([tie.players[1]!.wins, tie.players[0]!.leader, tie.players[0]!.suc, tie.players[1]!.cards], [1, s.homes[0], 1, []]);
  const win = r.defend(fight, 1, 3);
  assert.deepEqual([win.players[0]!.wins, win.players[0]!.leader, win.players[1]!.leader, win.phase], [1, h, s.homes[1], 'act']);
  assert.ok(win.players[0]!.stars.includes('tran1'));
});
test('phần dưới của từng cột phải trả giá', () => {
  let s = r.pick(r.deal(2, shuffle), 0);
  s = r.low(s);
  assert.deepEqual([s.players[0]!.workers.length, s.players[0]!.res[1]], [3, 0]);
  assert.equal(r.low(s), s); // mỗi cột chỉ làm phần dưới một lần
  s = r.end(s);
  s = r.pick(s, 1);
  assert.equal(r.low(s, 0), s); // mới có 1 lúa, cần 2
  s = r.pick(r.end(set(r.end(s), 0, { res: [4, 0, 0, 0] })), 1);
  assert.equal(r.low(s, 0).players[0]!.xu, 4);
});
test('đủ 6 sao thì hết ván', () => {
  const base = set(r.pick(r.deal(2, shuffle), 3), 0, { stars: ['tran1', 'tran2', 'nang', 'tho', 'suc'], xu: 10 });
  assert.equal(r.low(base).over, false); // 11 xu chưa đủ sao
  const s = r.low(set(base, 0, { xu: 11 }));
  assert.deepEqual([s.over, s.winner, s.players[0]!.stars.length], [true, 0, 6]);
});
test('máy chơi hết ván', () => {
  for (const n of [2, 3, 4]) {
    let s = r.deal(n, shuffle);
    for (let i = 0; !s.over; i++) {
      assert.ok(i < 4000, 'ván bị kẹt');
      const [m, a, b] = bot(s) as [string, number, number];
      const next = m === 'pick' ? r.pick(s, a) : m === 'go' ? r.go(s, a, b) : m === 'fight' ? r.fight(s, a, b) : m === 'defend' ? r.defend(s, a, b)
        : m === 'gom' ? r.gom(s) : m === 'forge' ? r.forge(s) : m === 'upgrade' ? r.upgrade(s, a) : m === 'low' ? r.low(s, a) : r.end(s);
      assert.notEqual(next, s, `${m} ${a} ${b} ${s.phase}`);
      s = next;
    }
    assert.notEqual(s.winner, null);
  }
});
