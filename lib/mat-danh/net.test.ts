// Phòng nhiều máy, chạy trên master Local: cùng master và cùng bộ lọc với máy chủ phòng P2P.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Client } from 'boardgame.io/client';
import { Local } from 'boardgame.io/multiplayer';
import { netGame } from '../net-match.ts';
import { MatDanh } from './game.ts';
import { remaining, type State } from './rules.ts';

const sleep = () => new Promise((r) => setTimeout(r, 20));

test('bàn chung không nhận được sơ đồ màu, đội trưởng gợi ý đúng lượt từ máy mình', async () => {
  const game = netGame(MatDanh);
  const master = Local();
  const clients = ['0', '1', '2'].map((playerID) => Client<State>({ game, numPlayers: 3, playerID, multiplayer: master, debug: false }));
  clients.forEach((c) => c.start());
  await sleep();
  const [table, red, blue] = clients as [typeof clients[0], typeof clients[0], typeof clients[0]];
  const G = (c: typeof table) => c.getState()!.G;
  const run = async (c: typeof table, name: string, ...args: unknown[]) => { c.moves[name]!(...args); await sleep(); };

  await run(red, 'redeal'); // chỉ máy chủ phòng được chia
  assert.equal((G(table) as State & { waiting?: boolean }).waiting, true);
  await run(table, 'redeal');
  assert.equal((G(table) as State & { waiting?: boolean }).waiting, undefined);

  const key = G(red).key;
  assert.ok(key.every((k) => k >= 0));
  assert.deepEqual(G(blue).key, key);
  assert.ok(G(table).key.every((k) => k === -1));
  // boardgame.io gửi cả state khai cuộc: trong đó cũng không được có sơ đồ.
  const initial = (table as unknown as { initialState: { G: State } }).initialState.G;
  assert.ok(initial.key.every((k) => k === -1));
  assert.equal(remaining(G(table), G(table).first), 9);

  const team = G(table).team;
  const [mine, other] = team === 0 ? [red, blue] : [blue, red];
  await run(other, 'hint', 'zzz', 1);
  assert.equal(G(table).clue, null);
  await run(mine, 'hint', 'zzz', 1);
  assert.equal(G(table).clue!.text, 'zzz');

  const own = key.indexOf(team as 0 | 1);
  await run(mine, 'guess', own); // đội trưởng không được đoán
  assert.equal(G(table).shown[own], false);
  await run(table, 'guess', own);
  assert.equal(G(table).shown[own], true);
  assert.equal(G(table).key[own], team);
  assert.equal(remaining(G(table), team), 8);

  await run(table, 'guess', key.indexOf(3)); // trúng sát thủ: hết ván, lật hết
  assert.equal(G(table).over, true);
  assert.deepEqual(G(table).key, key);
  await run(table, 'redeal');
  assert.equal(G(table).over, false);
  assert.ok(G(table).key.every((k) => k === -1));
  clients.forEach((c) => c.stop());
});
