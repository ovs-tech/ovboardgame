// Ma sói mỗi người một máy: chơi hết ván, mỗi ghế chỉ dùng phần mình thấy.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Client } from 'boardgame.io/client';
import { Local } from 'boardgame.io/multiplayer';
import { netGame, roomMoves } from '../net-match.ts';
import { MaSoiRoom, type RoomState } from './room.ts';
import type { Config } from './rules.ts';

const sleep = () => new Promise((r) => setTimeout(r, 2));

const CONFIG: Config = {
  cards: ['wolf', 'wolf', 'seer', 'guard', 'witch', 'hunter', 'cupid', 'villager'],
  captain: true,
  reveal: false,
};

test('ma-soi: chơi hết ván trong phòng', async () => {
  for (let round = 0; round < 5; round++) {
    const master = Local();
    const game = netGame<any>(MaSoiRoom);
    const clients = Array.from({ length: 8 }, (_, p) => Client<any>({ game, numPlayers: 8, playerID: String(p), multiplayer: master, debug: false }));
    clients.forEach((c) => c.start());
    await sleep();
    const views = () => clients.map((c) => c.getState()!.G as RoomState);
    const moves = clients.map((c) => roomMoves(c, MaSoiRoom.seats));
    const step = async (seat: number, name: string, ...args: unknown[]) => {
      const before = clients[0]!.getState()!._stateID;
      moves[seat]![name]!(...args);
      await sleep();
      assert.notEqual(clients[0]!.getState()!._stateID, before, `${name} của ghế ${seat} bị từ chối (pha ${views()[0].phase})`);
    };

    await step(0, 'redeal');
    await step(0, 'deal', CONFIG);
    for (let seat = 0; seat < 8; seat++) {
      // Chỉ thấy vai của mình.
      assert.ok(views()[seat]!.roles.every((r, i) => i === seat || r === 'villager'));
      await step(seat, 'ready', seat);
    }

    for (let i = 0; !views()[0]!.over; i++) {
      assert.ok(i < 500, 'ván không kết thúc');
      const all = views();
      const s = all[0]!;
      const alive = s.alive.flatMap((a, p) => (a ? [p] : []));
      all.forEach((v, seat) => {
        if (v.over) return;
        const wolf = !!v.you!.mates.length;
        if (!wolf) assert.ok(v.wolf.every((w, p) => !w || p === seat), `ghế ${seat} biết ai là sói`);
        if (v.you!.lover === null) assert.equal(v.lovers, null);
      });

      if (s.phase === 'night') {
        const seat = all.findIndex((v) => v.you!.acting);
        if (seat < 0) { await step(0, 'skipIdle'); continue; }
        const v = all[seat]!;
        const { allowed, count } = v.you!;
        const current = v.steps[0];
        if (current === 'seer') {
          await step(seat, 'probe', seat, allowed[0]);
          assert.equal(typeof views()[seat]!.you!.found, 'boolean');
          await step(seat, 'act', seat, [allowed[0]]);
        } else if (current === 'witch') await step(seat, 'act', seat, [0, -1]);
        else if (current === 'guard') await step(seat, 'act', seat, []);
        else await step(seat, 'act', seat, allowed.slice(0, count));
      } else if (s.phase === 'captain' || s.phase === 'successor') await step(0, 'elect', alive[0]);
      else if (s.phase === 'day') await step(0, 'startVote');
      else if (s.phase === 'vote') await step(0, 'vote', alive[round % alive.length]);
      else if (s.phase === 'shoot') await step(s.shooters[0]!, 'shoot', -1);
      else if (s.phase === 'dusk') await step(0, 'sleep');
    }

    await step(0, 'deal', CONFIG);
    assert.equal(views()[0]!.phase, 'deal');
    clients.forEach((c) => c.stop());
  }
});
