import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BOT_TEAM, brain, pickClue } from './bot.ts';
import { deal, guess, hint, stop, view, type State } from './rules.ts';
import { conceptOf, TOPICS } from './topics.ts';
import { EN, JA, POOL, ZH } from './words.ts';

const shuffle = <T>(list: T[], seed: { n: number }) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    seed.n = (seed.n * 48271) % 2147483647;
    const j = seed.n % (i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
};

const isBot = (seat: number) => seat === 2;

test('mọi từ thuộc ít nhất một chủ đề, nhãn chủ đề không trùng từ nào trên bàn', () => {
  const things = new Set(TOPICS.flatMap((t) => [...t.things]));
  for (const word of EN) assert.ok(things.has(word), `${word} không có chủ đề`);
  for (const topic of TOPICS) for (const c of topic.things) assert.ok(EN.includes(c), `${c} không phải từ`);
  for (const word of POOL) assert.ok(conceptOf(word), `${word} không có khái niệm`);
  for (const topic of TOPICS) {
    const labels = Object.values(topic.label).map((l) => l.toLowerCase());
    for (const list of [POOL, EN, ZH, JA]) for (const w of list) assert.ok(!labels.includes(w.toLowerCase()), `nhãn ${w} trùng từ`);
  }
});

test('đội trưởng máy không gợi ý khi chưa thấy sơ đồ, và chỉ chơi lượt đội của mình', () => {
  const rnd = { n: 11 };
  const s = deal((l) => shuffle(l, rnd), POOL);
  const hidden = view(s, 0);
  assert.equal(brain({ ...hidden, team: BOT_TEAM }, isBot), null);
  assert.equal(brain({ ...s, team: 0 }, isBot), null);
  assert.equal(brain({ ...s, team: BOT_TEAM }, () => false), null);
  const move = brain({ ...s, team: BOT_TEAM }, isBot)!;
  assert.equal(move[0], 'hint');
});

test('gợi ý của máy nhắm đúng vào từ của đội mình', () => {
  let precise = 0, cases = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const rnd = { n: seed * 977 };
    const s = deal((l) => shuffle(l, rnd), POOL);
    const clue = pickClue(s, BOT_TEAM)!;
    assert.ok(clue.count >= 1 && clue.count <= 9);
    assert.notEqual(hint({ ...s, team: BOT_TEAM }, clue.text, clue.count), s, 'gợi ý bị từ chối');
    cases++;
    const topic = TOPICS.find((t) => Object.values(t.label).includes(clue.text))!;
    const cells = s.words.flatMap((w, i) => (topic.things.has(conceptOf(w) ?? '') ? [i] : []));
    if (cells.every((i) => s.key[i] !== 3)) precise++;
  }
  assert.ok(precise / cases > 0.9, `${precise}/${cases} gợi ý tránh sát thủ`);
});

/** Đội Đỏ chỉ đoán bừa; đội Xanh là máy. Ván phải kết thúc, máy chỉ được đi lượt Xanh. */
test('máy chơi đội Xanh thắng người đoán bừa', () => {
  let blue = 0;
  const games = 120;
  for (let seed = 1; seed <= games; seed++) {
    const rnd = { n: seed * 7919 };
    let s: State = deal((l) => shuffle(l, rnd), POOL);
    for (let i = 0; !s.over; i++) {
      assert.ok(i < 600, 'ván kẹt');
      const move = s.team === BOT_TEAM ? brain(s, isBot) : null;
      let next: State;
      if (move) {
        const [name, ...args] = move;
        next = name === 'hint' ? hint(s, args[0] as string, args[1] as number) : name === 'guess' ? guess(s, args[0] as number) : stop(s);
      } else if (!s.clue) {
        next = hint(s, 'zzz', 1);
      } else {
        const open = s.shown.flatMap((v, j) => (v ? [] : [j]));
        next = guess(s, open[Math.floor(rnd.n++ % open.length)]!);
      }
      assert.notEqual(next, s, `nước bị từ chối ở ván ${seed}`);
      s = next;
    }
    if (s.winner === BOT_TEAM) blue++;
  }
  assert.ok(blue / games > 0.6, `máy thắng ${blue}/${games}`);
});
