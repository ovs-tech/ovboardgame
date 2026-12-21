import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bot } from './bot.ts';
import { CARDS, WONDERS } from './cards.ts';
import { act, deal, open, price, quote, score, START, type State } from './rules.ts';

const keep = <T>(l: T[]) => l;
const fresh = () => deal(keep);

test('mỗi thời đại đúng 20 lá và đủ 8 kỳ quan', () => {
  for (const age of [1, 2, 3]) assert.equal(CARDS.filter((c) => c.age === age).length, 20);
  assert.equal(WONDERS.length, 8);
});

test('chỉ lấy được lá không còn bị đè', () => {
  const s = fresh();
  assert.ok(open(s, 14) && open(s, 19));
  assert.ok(!open(s, 0) && !open(s, 8));
  assert.equal(act(s, keep, { type: 'sell', slot: 0 }), s);
});

test('giá tài nguyên: thiếu thì 2 xu cộng số món đối thủ làm ra', () => {
  const s = fresh();
  const wood = CARDS.find((c) => c.make?.[0] === 0 && c.age === 1)!.id;
  assert.equal(price(s, 0, [0, 0], 0), 4);
  s.players[1]!.built.push(wood);
  assert.equal(price(s, 0, [0, 0], 0), 6);
  s.players[0]!.built.push(wood);
  assert.equal(price(s, 0, [0, 0], 0), 3);
});

test('bán lá được 2 xu và chuyển lượt', () => {
  const s = fresh();
  const next = act(s, keep, { type: 'sell', slot: 19 });
  assert.equal(next.players[0]!.coins, 9);
  assert.equal(next.turn, 1);
  assert.equal(next.pyramid[19], -1);
});

test('đẩy biên qua mốc thì đối thủ mất xu, đủ 9 thì thắng quân sự', () => {
  let s: State = { ...fresh(), turn: 0 };
  const guard = CARDS.findIndex((c) => c.shields === 1 && c.age === 1);
  s.pyramid[19] = guard;
  s.players[0]!.built.push(...CARDS.filter((c) => c.make?.[0] === 2).slice(0, 1).map((c) => c.id));
  s = act(s, keep, { type: 'build', slot: 19 });
  assert.equal(s.front, 1);
  s = { ...s, turn: 0, front: 2, pyramid: s.pyramid.map((c, i) => (i === 18 ? guard : c)) };
  s = act(s, keep, { type: 'build', slot: 18 });
  assert.equal(s.front, 3);
  assert.equal(s.players[1]!.coins, 5);
  s = { ...s, turn: 0, front: 8, pyramid: s.pyramid.map((c, i) => (i === 17 ? guard : c)) };
  s = act(s, keep, { type: 'build', slot: 17 });
  assert.deepEqual([s.over, s.by, s.winners], [true, 'quan', [0]]);
});

test('đủ 6 ký hiệu học thuật khác nhau thì thắng ngay', () => {
  const s = fresh();
  const sci = [0, 1, 2, 3, 4, 5].map((x) => CARDS.find((c) => c.science === x)!.id);
  s.players[0]!.built.push(...sci.slice(1));
  s.pyramid[19] = sci[0]!;
  s.players[0]!.coins = 50;
  const next = act(s, keep, { type: 'build', slot: 19 });
  assert.deepEqual([next.by, next.winners], ['hoc', [0]]);
});

test('kỳ quan "lượt nữa" giữ lượt, quá 7 kỳ quan thì không dựng nữa', () => {
  const s = fresh();
  const again = s.players[0]!.wonders.find((w) => WONDERS[w.id]!.gain.again);
  s.players[0]!.coins = 99;
  if (again) assert.equal(act(s, keep, { type: 'wonder', slot: 19, wonder: again.id }).turn, 0);
  s.players[0]!.wonders.forEach((w) => (w.done = true));
  s.players[1]!.wonders.slice(0, 3).forEach((w) => (w.done = true));
  assert.equal(quote(s, 0, { type: 'wonder', slot: 19, wonder: s.players[1]!.wonders[3]!.id }), null);
  s.players[1]!.wonders[3]!.done = false;
  s.players[0]!.wonders[0]!.done = false;
  assert.equal(quote(s, 0, { type: 'wonder', slot: 19, wonder: s.players[0]!.wonders[0]!.id }) !== null, true);
});

test('máy tự chơi hết ván, ván nào cũng kết thúc và có người thắng', () => {
  for (let i = 0; i < 40; i++) {
    let s = deal((l) => [...l].sort(() => Math.random() - 0.5));
    for (let n = 0; n < 200 && !s.over; n++) {
      const [, a] = bot(s) as ['act', Parameters<typeof act>[2]];
      const next = act(s, (l) => [...l].sort(() => Math.random() - 0.5), a);
      assert.notEqual(next, s, 'nước máy chọn phải hợp lệ');
      s = next;
    }
    assert.ok(s.over && s.winners.length > 0);
    assert.ok(score(s, 0).total >= 0);
  }
  assert.ok(START.length === 5);
});
