// Phòng nhiều máy có máy chơi thay: máy chủ phòng đi thay ghế máy bằng đúng phần bàn ghế ấy thấy.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Client } from 'boardgame.io/client';
import { Local } from 'boardgame.io/multiplayer';
import { brain as baiCao } from '../bai-cao/bot.ts';
import { BaiCao } from '../bai-cao/game.ts';
import { brain as catTe } from '../cat-te/bot.ts';
import { CatTe } from '../cat-te/game.ts';
import { brain as caNgua } from '../ca-ngua/bot.ts';
import { CaNguaRoom, toState } from '../ca-ngua/game.ts';
import { legalMoves } from '../ca-ngua/rules.ts';
import { mergeViews, netGame, roomMoves } from '../net-match.ts';
import { brain as lieng } from '../lieng/bot.ts';
import { Lieng } from '../lieng/game.ts';
import { brain } from '../mat-danh/bot.ts';
import { MatDanh } from '../mat-danh/game.ts';
import { brain as phom } from '../phom/bot.ts';
import { Phom } from '../phom/game.ts';
import { brain as tienLen } from '../tien-len/bot.ts';
import { TienLen } from '../tien-len/game.ts';
import { brain as xiLat } from '../xi-lat/bot.ts';
import { XiLat } from '../xi-lat/game.ts';
import { brain as xiTo } from '../xi-to/bot.ts';
import { XiTo } from '../xi-to/game.ts';
import type { Brain } from '../bot.ts';
import type { TurnGame } from '../turn-game.ts';

const sleep = () => new Promise((r) => setTimeout(r, 5));
type Any = any;
const hidden = (cards: number[]) => cards.every((c) => c < 0);
const open = (cards: number[]) => cards.every((c) => c >= 0);

const CASES: [TurnGame<Any>, Brain<Any>][] = [
  [TienLen, tienLen], [Phom, phom], [CatTe, catTe], [BaiCao, baiCao], [XiLat, xiLat], [Lieng, lieng], [XiTo, xiTo],
];

// Ghế 0: máy chủ phòng, ghế 1: máy khách, ghế 2: máy chơi thay.
for (const [game, think] of CASES) {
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
        if (game.name !== 'xi-to') {
          assert.ok(open(merged.hands[0]) && open(merged.hands[2]), 'thiếu bài của ghế máy chủ hoặc máy');
          if (!merged.over && !merged.shown?.[1]) assert.ok(hidden(merged.hands[1]), 'máy chủ thấy bài máy khách');
        } else if (!merged.over) {
          // Xì tố: lá đầu của mỗi ghế úp, trừ ghế mình và ghế máy.
          assert.ok(merged.hands[1][0] < 0 && merged.hands[0][0] >= 0 && merged.hands[2][0] >= 0, 'xì tố: lá úp sai ghế');
        }
        const before = clients[0]!.getState()!._stateID;
        const guest = clients[1]!.getState()!.G;
        // Ghế nào tới lượt: người ở ghế 0 và 1 đi bằng máy của họ; ghế 2 do máy chủ đi.
        const seat = game.name === 'bai-cao' ? merged.shown.findIndex((s: boolean) => !s) : merged.turn;
        // Mọi ghế đi bằng chính bộ não của game, trên đúng phần bàn ghế đó thấy.
        const [name, ...args] = think(seat === 1 ? guest : merged, () => true)!;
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

test('ca-ngua: máy chủ phòng đổ và đi ngựa thay ghế máy tới hết ván', async () => {
  const net = netGame<Any>(CaNguaRoom, { dice: 1 });
  const master = Local();
  const clients = ['0', '1', '2'].map((playerID) => Client<Any>({ game: net, numPlayers: 3, playerID, multiplayer: master, debug: false }));
  clients.forEach((c) => c.start());
  await sleep();
  const moves = clients.map((c, seat) => roomMoves(c, CaNguaRoom.seats, seat === 0 ? {
    is: (p) => p >= 2,
    play: (p, name, args) => (c as Any).transport.sendAction(c.getState(), { type: 'MAKE_MOVE', payload: { type: name, args, playerID: String(p) } }),
  } : undefined));
  const state = () => clients[0]!.getState()!;
  moves[0]!.redeal!();
  await sleep();
  for (let i = 0; state().G.winner === null; i++) {
    assert.ok(i < 5000, 'ván không kết thúc');
    const s = toState(state().G, state().ctx);
    const before = state()._stateID;
    // Ghế 2 là máy: chỉ máy chủ (ghế 0) đi thay nó; máy khách ghế 1 gọi thay không được.
    if (s.turn === 2) moves[1]!.rollDie!();
    const by = s.turn === 2 ? 0 : s.turn;
    if (s.dice === null) moves[by]!.rollDie!();
    else if (legalMoves(s).length) moves[by]!.moveHorse!(caNgua(s, () => true)![1]);
    else moves[by]!.skip!();
    await sleep();
    assert.equal(state()._stateID, before + 1);
  }
  clients.forEach((c) => c.stop());
});

test('mat-danh: máy chủ phòng làm đội trưởng và người đoán đội Xanh, bàn chung vẫn không có sơ đồ', async () => {
  const net = netGame<Any>(MatDanh, undefined, (g) => { truth = g; });
  let truth: Any = null;
  const master = Local();
  const clients = ['0', '1', '2'].map((playerID) => Client<Any>({ game: net, numPlayers: 3, playerID, multiplayer: master, debug: false }));
  clients.forEach((c) => c.start());
  await sleep();
  const moves = clients.map((c, seat) => roomMoves(c, MatDanh.seats, seat === 0 ? {
    is: (p) => p >= 2,
    play: (p, name, args) => (c as Any).transport.sendAction(c.getState(), { type: 'MAKE_MOVE', payload: { type: name, args, playerID: String(p) } }),
  } : undefined));
  const state = () => clients[0]!.getState()!;
  moves[0]!.redeal!();
  await sleep();
  const table = () => state().G;
  assert.ok(table().key.every((k: number) => k === -1), 'bàn chung thấy sơ đồ');
  for (let i = 0; !table().over; i++) {
    assert.ok(i < 600, 'ván không kết thúc');
    const before = state()._stateID;
    const merged = mergeViews(truth, [table(), MatDanh.seats!.view!(truth, 2)]);
    const bot = brain(merged, (seat) => seat === 2);
    if (bot) {
      moves[0]![bot[0]!]!(...bot.slice(1));
    } else if (!table().clue) {
      // Đội Đỏ: đội trưởng người ở ghế 1 gợi ý từ máy mình.
      moves[1]!.hint!('zzz', 1);
    } else {
      const open = table().shown.flatMap((v: boolean, j: number) => (v ? [] : [j]));
      moves[0]!.guess!(open[i % open.length]);
    }
    await sleep();
    assert.notEqual(state()._stateID, before, `nước bị từ chối ở bước ${i}`);
  }
  clients.forEach((c) => c.stop());
});
