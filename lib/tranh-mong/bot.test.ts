import assert from 'node:assert/strict';
import { test } from 'node:test';
import { brain, describe, fit } from './bot.ts';
import { scene } from './scene.ts';
import { deal, offer, proceed, tell, vote, view, GOAL, type State } from './rules.ts';

const shuffle = <T>(list: T[], seed: { n: number }) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    seed.n = (seed.n * 48271) % 2147483647;
    const j = seed.n % (i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
};

test('máy nhận ra tranh của chính câu mình kể', () => {
  let hits = 0;
  for (let card = 0; card < 90; card++) {
    const others = Array.from({ length: 12 }, (_, i) => (card + 7 * (i + 1)) % 90);
    const clue = describe(card);
    if (others.every((o) => fit(card, clue) >= fit(o, clue))) hits++;
  }
  assert.ok(hits >= 70, `chỉ ${hits}/90 lá được nhận ra`);
});

test('câu gõ không dấu vẫn khớp', () => {
  const card = 5;
  const thing = scene(card).things[0]!.thing;
  assert.ok(fit(card, describe(card)) > 0, thing);
  assert.equal(fit(card, describe(card)), fit(card, describe(card).normalize('NFD').replace(/\p{M}/gu, '')));
});

test('cả bàn là máy: chơi tới đủ điểm, mỗi máy chỉ dùng phần bàn mình thấy', () => {
  for (const players of [3, 4, 5, 6]) {
    const rnd = { n: players * 104729 };
    let s: State = deal(players, (l) => shuffle(l, rnd));
    for (let i = 0; !s.over; i++) {
      assert.ok(i < 3000, 'ván kẹt');
      if (s.phase === 'mo') { s = proceed(s, (l) => shuffle(l, rnd)); continue; }
      const seat = s.turn;
      const move = brain(view(s, seat), (p) => p === seat);
      assert.ok(move, `ghế ${seat} không có nước ở ${s.phase}`);
      const [name, ...args] = move;
      const next = name === 'tell' ? tell(s, args[0] as number, args[1] as string)
        : name === 'offer' ? offer(s, (l) => shuffle(l, rnd), args[0] as number)
        : vote(s, args[0] as number);
      assert.notEqual(next, s, `${name} bị từ chối`);
      s = next;
    }
    assert.ok(Math.max(...s.scores) >= GOAL);
  }
});
