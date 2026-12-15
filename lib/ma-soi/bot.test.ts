import assert from 'node:assert/strict';
import { test } from 'node:test';
import { brain, pointing } from './bot.ts';
import type { RoomState } from './room.ts';
import { act, canAct, create, deal, defaultConfig, elect, seen, shoot, sleep, startVote, vote, TIE, type Config, type State } from './rules.ts';

const shuffle = <T>(list: T[], seed: { n: number }) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    seed.n = (seed.n * 48271) % 2147483647;
    const j = seed.n % (i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
};
const all = () => true;

/** Cả làng là máy, người quản trò (bàn tính phiếu) cộng phiếu các máy chỉ tay. */
function playOut(players: number, seed: number, config: Config = defaultConfig(players)): State {
  const rnd = { n: seed };
  let s: State = deal(create(players), config, (l) => shuffle(l, rnd));
  for (let i = 0; !s.over; i++) {
    assert.ok(i < 2000, `ván kẹt ở pha ${s.phase}`);
    const before = s;
    if (s.phase === 'captain' || s.phase === 'successor') s = elect(s, s.alive.indexOf(true));
    else if (s.phase === 'day') s = startVote(s);
    else if (s.phase === 'dusk') s = sleep(s);
    // Vai đã chết vẫn được gọi, quản trò cho qua.
    else if (s.phase === 'night' && !canAct(s, s.steps[0]!)) s = act(s, []);
    else if (s.phase === 'vote') {
      const tally = new Map<number, number>();
      for (const [, target] of pointing(s as RoomState, all)) tally.set(target, (tally.get(target) ?? 0) + 1);
      const top = [...tally.entries()].sort((a, b) => b[1] - a[1]);
      s = vote(s, !top.length ? null : top[1] && top[1][1] === top[0]![1] ? (s.config.cards.includes('scapegoat') ? TIE : null) : top[0]![0]);
    } else {
      const move = brain(s as RoomState, all);
      assert.ok(move, `không có nước ở pha ${s.phase}, lượt ${s.steps[0]}`);
      const [name, ...args] = move;
      if (name === 'ready') s = seen(s);
      else if (name === 'shoot') s = shoot(s, args[0] as number);
      else s = act(s, args[1] as number[]);
    }
    assert.notEqual(s, before, `nước bị từ chối ở pha ${before.phase}, lượt ${before.steps[0]}`);
  }
  return s;
}

test('cả làng là máy: mọi cỡ bàn chơi hết ván', () => {
  for (let players = 5; players <= 18; players++) {
    const wins: Record<string, number> = {};
    for (let seed = 1; seed <= 30; seed++) {
      const s = playOut(players, seed * 104729 + players);
      wins[s.winner!] = (wins[s.winner!] ?? 0) + 1;
    }
    assert.ok(wins.village && wins.wolf, `${players} người: ${JSON.stringify(wins)}`);
  }
});

test('mọi vai đều chơi được: bộ bài đủ các vai đặc biệt', () => {
  const cards = ['wolf', 'alpha', 'bigbad', 'seer', 'guard', 'witch', 'hunter', 'cupid', 'littlegirl', 'elder', 'idiot', 'scapegoat',
    'raven', 'fox', 'bear', 'knight', 'wildchild', 'halfwolf', 'piper', 'angel', 'whitewolf', 'villager', 'villager', 'villager'] as const;
  for (let seed = 1; seed <= 40; seed++) {
    playOut(cards.length, seed * 7919, { cards: [...cards], captain: true, reveal: true });
  }
  const withThief: Config = { cards: ['wolf', 'wolf', 'seer', 'thief', 'villager', 'villager', 'villager', 'villager', 'villager', 'villager'], captain: false, reveal: false };
  for (let seed = 1; seed <= 20; seed++) playOut(8, seed * 31, withThief);
  const kin: Config = { cards: ['wolf', 'sisters', 'sisters', 'brothers', 'brothers', 'brothers', 'seer', 'villager', 'villager'], captain: false, reveal: false };
  for (let seed = 1; seed <= 20; seed++) playOut(9, seed * 53, kin);
});

test('máy chỉ làm khi mọi người được gọi đều là máy, và sói không cắn bạn', () => {
  for (let seed = 1; seed <= 30; seed++) {
    let g: State = deal(create(8), defaultConfig(8), (l) => shuffle(l, { n: seed * 17 }));
    for (let seat = 0; seat < 8; seat++) g = seen(g);
    // Không ghế nào là máy: máy đứng yên.
    assert.equal(brain(g as RoomState, () => false), null);
    for (let i = 0; i < 12 && g.phase === 'night'; i++) {
      const step = g.steps[0]!;
      if (!canAct(g, step)) { g = act(g, []); continue; }
      const move = brain(g as RoomState, all)!;
      if (step === 'wolves') assert.equal(g.wolf[(move[2] as number[])[0]!], false, 'sói cắn sói');
      g = act(g, move[2] as number[]);
    }
  }
});
