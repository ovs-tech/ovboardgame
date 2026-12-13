// Phòng nhiều máy của lô tô, chạy trên master Local.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Client } from 'boardgame.io/client';
import { Local } from 'boardgame.io/multiplayer';
import { netGame, roomMoves } from '../net-match.ts';
import { LoTo } from './game.ts';
import type { State } from './rules.ts';

const sleep = () => new Promise((r) => setTimeout(r, 20));

test('máy khách không biết số sắp xổ, chạm đúng lúc số mới vừa xổ vẫn được tính', async () => {
  const game = netGame(LoTo);
  const master = Local();
  const clients = ['0', '1'].map((playerID) => Client<State>({ game, numPlayers: 2, playerID, multiplayer: master, debug: false }));
  clients.forEach((c) => c.start());
  await sleep();
  const [host, guest] = clients as [typeof clients[0], typeof clients[0]];
  const G = () => guest.getState()!.G;

  host.moves.redeal!();
  await sleep();
  assert.equal(G().bag.length, 90);
  assert.ok(G().bag.every((n) => n === 0));

  // Xổ tới khi mỗi người có một số trên tờ.
  const has = (p: number) => G().called.find((n) => G().tickets[p]!.includes(n));
  while (!has(0) || !has(1)) {
    host.moves.call!();
    await sleep();
  }
  assert.ok(G().called.every((n) => n > 0));
  const moves = roomMoves(guest, LoTo.seats!.seated); // gọi kèm ghế như giao diện
  // Nước của máy khách đi chậm một nhịp, tới sau khi máy chủ phòng đã xổ thêm số.
  const link = (guest as unknown as { transport: { sendAction: (...args: unknown[]) => void } }).transport;
  const send = link.sendAction.bind(link);
  link.sendAction = (...args) => { setTimeout(() => send(...args), 5); };
  moves.mark!(1, has(1));
  host.moves.call!();
  await sleep();
  assert.deepEqual(G().marks, [[], [has(1)]]);
  clients.forEach((c) => c.stop());
});
