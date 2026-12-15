import assert from 'node:assert/strict';
import { test } from 'node:test';
import { actor, bot } from './bot.ts';
import { BOSSES, HEROES } from './data.ts';
import * as R from './rules.ts';

/** Xáo giữ nguyên thứ tự: xúc xắc luôn ra 1. */
const keep: R.Shuffle = (l) => [...l];
/** Ép số đổ ra `value` (mọi xấp bài khác giữ nguyên). */
const fixed = (value: number): R.Shuffle => (l) => {
  const out = [...l];
  if (typeof out[0] === 'number') out.unshift(...out.splice(value - 1, 1));
  return out;
};

const started = (count = 2) => {
  let s = R.chooseBoss(R.deal(count, keep), keep, 0);
  for (let p = 0; p < count; p++) s = R.pickHero(s, keep, p, 0, 0);
  return s;
};
const fight = (count = 1) => {
  let s = started(Math.max(2, count));
  s = { ...s, phase: 'path', paths: s.players.map(() => null) };
  for (let p = 0; p < s.players.length; p++) s = R.go(s, keep, p, p < count);
  return s;
};
const set = (s: R.State, seat: number, change: Partial<R.Player>): R.State =>
  ({ ...s, players: s.players.map((p, i) => (i === seat ? { ...p, ...change } : p)) });

test('trùm quyết định vùng cuối, mỗi người một nhân vật', () => {
  const s = R.chooseBoss(R.deal(2, keep), keep, 2);
  assert.equal(s.order.at(-1), BOSSES[2]!.region);
  assert.equal(new Set(s.order).size, 4);
  const one = R.pickHero(s, keep, 1, 0, 0);
  assert.equal(R.pickHero(one, keep, 1, 0, 0), one);
  const two = R.pickHero(one, keep, 0, 1, 1);
  assert.equal(two.phase, 'story');
  assert.equal(two.teller, 0);
});

test('đạt số trên lá thì quái mất máu rồi phản đòn, trượt thì không mất', () => {
  let s = fight();
  assert.equal(s.phase, 'attack');
  s = R.declare(s, 0);
  const hit = R.throwDie(s, fixed(10));
  assert.equal(hit.fight!.hp, s.fight!.monster.hp - 2);
  assert.equal(hit.phase, 'counter');
  assert.equal(R.throwDie(s, fixed(2)).fight!.hp, s.fight!.monster.hp);
});

test('choáng thì quái mất lượt phản đòn', () => {
  const s = R.declare(fight(), 1); // Bổ trời giáng
  const after = R.throwDie(s, fixed(15));
  assert.equal(after.phase, 'attack');
  assert.equal(after.fight!.stun, 0);
});

test('bảo vật chỉ lật úp khi có tác dụng', () => {
  let s = set(fight(), 0, { items: [{ id: 0, used: false }] });
  s = R.ready(R.declare(s, 0), 0, 0);
  assert.equal(R.throwDie(s, fixed(2)).players[0]!.items[0]!.used, false);
  const hit = R.throwDie(s, fixed(10));
  assert.equal(hit.players[0]!.items[0]!.used, true);
  assert.equal(hit.fight!.hp, Math.max(0, s.fight!.hp - 3));
});

test('gục thì đổi hết vàng lấy 5 máu; không còn vàng thì đồng đội góp', () => {
  let s = set(set(fight(), 0, { hp: 1 }), 1, { gold: 2 });
  s = R.throwDie(R.declare(s, 0), fixed(2));
  s = R.throwDie(s, fixed(10));
  assert.equal(s.phase, 'result');
  assert.equal(s.players[0]!.hp, R.REVIVE_HP);
  assert.equal(s.players[1]!.gold, 1);
});

test('cả đội ngã trước ải gác thì thua', () => {
  let s = started(2);
  s = R.proceed({ ...s, phase: 'result', space: 3, card: null, fight: null }, keep);
  assert.equal(s.fight!.where, 'gate');
  s = set(set(s, 0, { hp: 1 }), 1, { hp: 1 });
  while (!s.over) {
    if (s.phase === 'attack') s = R.declare(s, 0);
    s = R.throwDie(s, fixed(s.phase === 'counter' ? 10 : 2));
  }
  assert.equal(s.win, false);
});

test('mua, lên cấp và cho đồ chỉ khi không đánh', () => {
  const s = set(started(2), 0, { gold: 9 });
  assert.equal(R.levelUp(set(fight(), 0, { gold: 9 }), 0).players[0]!.level, 1);
  const up = R.levelUp(set(s, 0, { hp: 3 }), 0);
  assert.equal(up.players[0]!.hp, R.HP);
  assert.equal(up.players[0]!.gold, 4);
  const shop = R.buy(up, 0);
  assert.equal(shop.offer!.cards.length, 3);
  const got = R.take(shop, keep, 0, 1);
  assert.equal(got.players[0]!.items.length, 1);
  assert.equal(got.pool.length, s.pool.length - 1);
  assert.equal(R.giveGold(got, 0, 1).players[1]!.gold, 1);
  assert.equal(R.giveGold(set(fight(), 0, { gold: 1 }), 0, 1).players[1]!.gold, 1);
});

test('máy chơi hết ván, thắng thua đều có', () => {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const shuffle: R.Shuffle = (l) => {
    const out = [...l];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [out[i], out[j]] = [out[j]!, out[i]!];
    }
    return out;
  };
  const rate: Record<number, number> = {};
  for (const count of [2, 3, 4]) {
    let wins = 0;
    for (let game = 0; game < 200; game++) {
      let s = R.chooseBoss(R.deal(count, shuffle), shuffle, game % BOSSES.length);
      for (let p = 0; p < count; p++) s = R.pickHero(s, shuffle, (p + game) % HEROES.length, game % 2, (game >> 1) % 2);
      for (let i = 0; !s.over; i++) {
        assert.ok(i < 2000, `ván không kết thúc ở ${s.phase}`);
        const seat = actor(s)!;
        const [name, ...args] = bot(s, seat) as [string, ...any[]];
        const next = name === 'roll' ? R.throwDie(s, shuffle)
          : name === 'declare' ? R.declare(s, args[0])
          : name === 'special' ? R.special(s)
          : name === 'proceed' ? R.proceed(s, shuffle)
          : name === 'choose' ? R.choose(s, shuffle, args[0])
          : name === 'go' ? R.go(s, shuffle, args[0], args[1])
          : name === 'ready' ? R.ready(s, args[0], args[1])
          : name === 'buy' ? R.buy(s, args[0])
          : name === 'take' ? R.take(s, shuffle, args[0], args[1])
          : R.levelUp(s, args[0]);
        assert.notEqual(next, s, `${name} bị từ chối ở ${s.phase}`);
        s = next;
      }
      if (s.win) wins++;
    }
    rate[count] = wins / 200;
    assert.ok(wins > 40 && wins < 200, `${count} người thắng ${wins}/200`);
  }
  console.log('tỉ lệ thắng', rate);
});
