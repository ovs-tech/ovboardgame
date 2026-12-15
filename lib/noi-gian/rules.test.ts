import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Client } from 'boardgame.io/client';
import { Local } from 'boardgame.io/multiplayer';
import { netGame, roomMoves } from '../net-match.ts';
import { NoiGian } from './game.ts';
import { deal, pick, play, propose, ready, spyCount, teamSize, view, vote, type State } from './rules.ts';

const same = <T>(list: T[]) => list;

/** Ván đã xem vai xong, ghế 0 làm đội trưởng; hai ghế đầu (hoặc 3, 4) là gián điệp. */
function start(n: number): State {
  let s = deal(n, same);
  for (let p = 0; p < n; p++) s = ready(s, p);
  return s;
}
const team = (s: State, list: number[]) => propose(list.reduce(pick, s));
const votes = (s: State, yes: number) => s.roles.reduce((now, _, p) => vote(now, p, p < yes), s);
const mission = (s: State, list: number[], fails: number) => {
  let left = fails;
  return list.reduce((now, p) => play(now, p, !(now.roles[p] === 'gian' && left-- > 0)), votes(team(s, list), s.roles.length));
};

test('số gián điệp và cỡ đội theo số người', () => {
  assert.deepEqual([5, 6, 7, 8, 9, 10].map(spyCount), [2, 2, 3, 3, 3, 4]);
  assert.equal(teamSize(5, 0), 2);
  assert.equal(teamSize(10, 4), 5);
  assert.equal(start(7).roles.filter((r) => r === 'gian').length, 3);
});

test('đội phải đủ người mới đề nghị được, hoà phiếu là bác', () => {
  const s = start(6);
  const one = pick(s, 0);
  assert.equal(propose(one), one);
  assert.equal(team(s, [0]).phase, 'chon');
  assert.equal(pick(pick(pick(s, 0), 1), 2).team.length, 2);
  const tied = votes(team(s, [0, 1]), 3);
  assert.equal(tied.lastVote!.passed, false);
  assert.equal(tied.rejects, 1);
  assert.equal(tied.turn, 1);
  assert.equal(votes(team(s, [0, 1]), 4).phase, 'lam');
});

test('năm đội bị bác liên tiếp thì gián điệp thắng', () => {
  let s = start(5);
  for (let i = 0; i < 5; i++) s = votes(team(s, [0, 1]), 0);
  assert.equal(s.winner, 'gian');
});

test('phe ta không phá được; phi vụ thứ tư của 7 người cần hai lá Phá', () => {
  const s = votes(team(start(7), [0, 6]), 7);
  assert.equal(play(s, 6, false), s);
  assert.equal(play(s, 3, true), s); // ngoài đội
  let g = start(7);
  g = mission(g, [3, 4], 0);
  g = mission(g, [0, 3, 4], 1);
  g = mission(g, [3, 4, 5], 0);
  g = mission(g, [0, 1, 3, 4], 1);
  assert.equal(g.history[3]!.ok, true);
  assert.equal(g.winner, 'ta');
});

test('ba phi vụ hỏng thì gián điệp thắng', () => {
  let g = start(5);
  g = mission(g, [0, 1], 1);
  g = mission(g, [0, 1, 2], 1);
  g = mission(g, [0, 3], 2);
  assert.equal(g.winner, 'gian');
});

test('mỗi ghế chỉ thấy phần của mình', () => {
  const s = vote(team(start(5), [0, 1]), 2, true);
  assert.deepEqual(view(s, 2).roles, ['an', 'an', 'ta', 'an', 'an']);
  assert.deepEqual(view(s, 0).roles, s.roles);
  assert.equal(view(s, 0).votes[2], -1);
  assert.equal(view(s, 2).votes[2], 1);
  assert.deepEqual(view(s, null).roles, ['an', 'an', 'an', 'an', 'an']);
});

test('chơi hết ván trong phòng, đội trưởng đổi theo lượt', async () => {
  const sleep = () => new Promise((r) => setTimeout(r, 5));
  const master = Local();
  const game = netGame<State>(NoiGian);
  const clients = Array.from({ length: 5 }, (_, p) => Client<State>({ game, numPlayers: 5, playerID: String(p), multiplayer: master, debug: false }));
  clients.forEach((c) => c.start());
  await sleep();
  const moves = clients.map((c) => roomMoves(c, NoiGian.seats));
  const state = () => clients[0]!.getState()!;
  const run = async (seat: number, name: string, ...args: unknown[]) => {
    const before = state()._stateID;
    moves[seat]![name]!(...args);
    await sleep();
    assert.notEqual(state()._stateID, before, `${name} của ghế ${seat} bị từ chối`);
  };
  await run(0, 'redeal');
  for (let p = 0; p < 5; p++) await run(p, 'ready', p);
  for (let i = 0; !state().G.over; i++) {
    assert.ok(i < 20, 'ván không kết thúc');
    const { turn, history } = state().G;
    assert.equal(Number(state().ctx.currentPlayer), turn);
    const list = Array.from({ length: teamSize(5, history.length) }, (_, k) => k);
    for (const p of list) await run(turn, 'pick', p);
    await run(turn, 'propose');
    for (let p = 0; p < 5; p++) await run(p, 'vote', p, true);
    for (const p of list) await run(p, 'play', p, true);
  }
  assert.equal(state().G.winner, 'ta');
  await run(0, 'redeal');
  assert.equal(state().G.history.length, 0);
  clients.forEach((c) => c.stop());
});
