// Phòng nhiều máy có máy chơi thay: máy chủ phòng đi thay ghế máy bằng đúng phần bàn ghế ấy thấy.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Client } from 'boardgame.io/client';
import { Local } from 'boardgame.io/multiplayer';
import { bot as baiCao } from '../bai-cao/bot.ts';
import { BaiCao } from '../bai-cao/game.ts';
import { bot as catTe } from '../cat-te/bot.ts';
import { CatTe } from '../cat-te/game.ts';
import { mergeViews, netGame, roomMoves } from '../net-match.ts';
import { bot as phom } from '../phom/bot.ts';
import { Phom } from '../phom/game.ts';
import { bot as tienLen } from '../tien-len/bot.ts';
import { TienLen } from '../tien-len/game.ts';
import type { TurnGame } from '../turn-game.ts';

const sleep = () => new Promise((r) => setTimeout(r, 5));
type Any = any;
const hidden = (cards: number[]) => cards.every((c) => c < 0);
const open = (cards: number[]) => cards.every((c) => c >= 0);

const CASES: [TurnGame<Any>, (view: Any, isBot: (p: number) => boolean) => Any][] = [
  [TienLen, (v) => tienLen(v)],
  [Phom, (v) => phom(v)],
  [CatTe, (v) => catTe(v)],
  [BaiCao, (v, isBot) => baiCao(v, isBot)],
];

// Ghế 0: máy chủ phòng, ghế 1: máy khách, ghế 2: máy chơi thay.
for (const [game, pick] of CASES) {
  test(`${game.name}: máy chủ phòng đi thay ghế máy, ghế người khác vẫn bị che`, async () => {
    let truth: Any = null;
    // Local ghép master theo đối tượng game nên cả bàn dùng chung một bản; ghế 0 là nơi bàn thật được giữ lại.
    const net = netGame<Any>(game, undefined, (g) => { truth = g; });
    const master = Local();
    const clients = ['0', '1', '2'].map((playerID) => Client<Any>({
      game: net, numPlayers: 3, playerID, multiplayer: master, debug: false,
    }));
    clients.forEach((c) => c.start());
    await sleep();
    const view = game.seats!.view!;
    const moves = clients.map((c, seat) => roomMoves(c, game.seats, seat === 0 ? {
      is: (p) => p >= 2,
      play: (p, name, args) => (c as Any).transport.sendAction(c.getState(), { type: 'MAKE_MOVE', payload: { type: name, args, playerID: String(p) } }),
    } : undefined));
    const hostView = () => mergeViews(truth, [clients[0]!.getState()!.G, view(truth, 2)]);

    const round = async () => {
      for (let i = 0; !clients[0]!.getState()!.G.over; i++) {
        assert.ok(i < 300, 'ván không kết thúc');
        const merged = hostView();
        // Máy chủ thấy bài của mình và của máy; không thấy bài máy khách.
        assert.ok(open(merged.hands[0]) && open(merged.hands[2]), 'thiếu bài của ghế máy chủ hoặc máy');
        if (!merged.over && !merged.shown?.[1]) assert.ok(hidden(merged.hands[1]), 'máy chủ thấy bài máy khách');
        const before = clients[0]!.getState()!._stateID;
        const guest = clients[1]!.getState()!.G;
        // Ghế nào tới lượt: người ở ghế 0 và 1 đi bằng máy của họ; ghế 2 do máy chủ đi.
        const seat = game.name === 'bai-cao' ? merged.shown.findIndex((s: boolean) => !s) : merged.turn;
        // Bài cào: người thật tự nặn bài mình trước, máy lật sau cùng.
        const human = game.name === 'bai-cao' && seat < 2;
        const [name, ...args] = human ? ['reveal', seat] : seat === 1 ? pick(guest, (p) => p === 2) : pick(merged, (p) => p === 2);
        // Nước của máy cũng gọi từ máy chủ: tham số ghế (nếu có) đã nằm sẵn trong nước máy chọn.
        moves[seat === 2 ? 0 : seat]![name]!(...args);
        await sleep();
        assert.notEqual(clients[0]!.getState()!._stateID, before, `${name} của ghế ${seat} bị từ chối`);
      }
    };

    moves[0]!.redeal!();
    await sleep();
    await round();
    clients.forEach((c) => c.stop());
  });
}

test('ghế người chơi thường không đi thay được ghế khác', async () => {
  const net = netGame<Any>(TienLen);
  const master = Local();
  const clients = ['0', '1', '2'].map((playerID) => Client<Any>({ game: net, numPlayers: 3, playerID, multiplayer: master, debug: false }));
  clients.forEach((c) => c.start());
  await sleep();
  const guest = roomMoves(clients[1]!, TienLen.seats, { is: () => true, play: () => assert.fail('máy khách không được đi thay') });
  roomMoves(clients[0]!, TienLen.seats).redeal!();
  await sleep();
  const s = clients[1]!.getState()!;
  guest.pass!();
  await sleep();
  assert.equal(clients[1]!.getState()!._stateID, s._stateID);
  clients.forEach((c) => c.stop());
});
