import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Client } from 'boardgame.io/client';
import { Local } from 'boardgame.io/multiplayer';
import { bot as bomBot } from '../bom-hen-gio/bot.ts';
import { BomHenGio } from '../bom-hen-gio/game.ts';
import type { BotMove } from '../bot.ts';
import { bot as daoBot } from '../dao-hoang/bot.ts';
import { DaoHoang } from '../dao-hoang/game.ts';
import { bot as sungBot } from '../dau-sung/bot.ts';
import { DauSung } from '../dau-sung/game.ts';
import { LoTo } from '../lo-to/game.ts';
import { MauBinh } from '../mau-binh/game.ts';
import { turnGame, type TurnGame } from '../turn-game.ts';
import { followTurn, seatMoves } from '../use-local-match.ts';

const sleep = () => new Promise((r) => setTimeout(r, 20));

async function open<S extends Record<string, unknown>>(game: TurnGame<S>, numPlayers: number) {
  const client = Client<S>({ game: { ...game, seed: 'x', playerView: undefined }, numPlayers, playerID: '0', multiplayer: Local(), debug: false });
  followTurn(client, () => {});
  client.start();
  await sleep();
  const moves = seatMoves(client, game.seats);
  const run = async (name: string, ...args: unknown[]) => { moves[name]!(...args); await sleep(); };
  return { client, run, G: () => client.getState()!.G };
}

test('lô tô trên máy chung: ghế không tới lượt vẫn đánh dấu và hô được', async () => {
  const { client, run, G } = await open(LoTo, 3);
  await run('call');
  while (!G().tickets[2]!.includes(G().called.at(-1)!)) await run('call');
  const n = G().called.at(-1)!;
  await run('mark', 2, n);
  assert.deepEqual(G().marks[2], [n]);
  await run('kinh', 1); // hô nhầm
  assert.equal(G().fouls[1], 1);
  const before = G().called.length;
  await run('call'); // nút giữa bàn vẫn bấm được sau khi ghế khác vừa đi
  assert.equal(G().called.length, before + 1);
  client.stop();
});

test('mậu binh: ai cũng nộp bài được, chia ván mới sau đó', async () => {
  const { best } = await import('../mau-binh/bot.ts');
  const { client, run, G } = await open(MauBinh, 3);
  for (const p of [2, 0, 1]) await run('arrange', p, best(G().hands[p]!));
  assert.equal(G().over, true);
  await run('again');
  assert.equal(G().over, false);
  client.stop();
});

type Toy = { turn: number; over: boolean; secret: number[]; by: number[] };
const toy = () => turnGame<Toy>('toy', () => ({ turn: 0, over: false, secret: [10, 11], by: [] }), {
  step: (s) => ({ ...s, turn: 1 - s.turn }),
  tap: (s, _, seat: number) => ({ ...s, by: [...s.by, seat] }),
  answer: (s) => ({ ...s, by: [...s.by, 9] }),
}, {
  seated: ['tap'],
  actor: (s) => (s.by.length ? 1 : s.turn),
  view: (s, seat) => ({ ...s, secret: s.secret.map((v, p) => (p === seat ? v : -1)) }),
});

test('mỗi người một máy: không đi thay được ghế khác, không thấy phần giấu', async () => {
  const game = { ...toy(), seed: 'x' };
  const master = Local();
  const [a, b] = ['0', '1'].map((playerID) => Client<Toy>({ game, numPlayers: 2, playerID, multiplayer: master, debug: false }));
  a!.start();
  b!.start();
  await sleep();
  assert.deepEqual(a!.getState()!.G.secret, [10, -1]);
  assert.deepEqual(b!.getState()!.G.secret, [-1, 11]);

  b!.moves.step!(); // chưa tới lượt ghế 1
  await sleep();
  assert.equal(a!.getState()!.G.turn, 0);
  b!.moves.tap!(0); // tham số giả không đổi được người bấm
  await sleep();
  assert.deepEqual(a!.getState()!.G.by, [1]);
  a!.moves.answer!(); // giờ người phải đi là ghế 1
  await sleep();
  assert.deepEqual(a!.getState()!.G.by, [1]);
  b!.moves.answer!();
  await sleep();
  assert.deepEqual(a!.getState()!.G.by, [1, 9]);
  a!.stop();
  b!.stop();
});

// Những game có người đi ngoài lượt: máy chơi qua boardgame.io, nước nào cũng phải được nhận.
for (const [game, players, bot] of [[BomHenGio, 4, bomBot], [DauSung, 5, sungBot], [DaoHoang, 4, daoBot]] as [TurnGame<any>, number, (s: any) => BotMove][]) {
  test(`${game.name}: nước của máy không bị từ chối`, async () => {
    const { client, run } = await open(game, players);
    for (let i = 0; i < 200 && !client.getState()!.G.over; i++) {
      const before = client.getState()!._stateID;
      const [name, ...args] = bot(client.getState()!.G);
      await run(name, ...args);
      assert.ok(client.getState()!._stateID > before, `kẹt ở bước ${i}: ${name} ${JSON.stringify(args)}`);
    }
    client.stop();
  });
}
