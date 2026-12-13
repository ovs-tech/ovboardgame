// Phòng nhiều máy của các game bài, trên master Local: mỗi máy tự đi bằng đúng phần bàn mình được thấy.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Client } from 'boardgame.io/client';
import { Local } from 'boardgame.io/multiplayer';
import { bot as baiCao } from '../bai-cao/bot.ts';
import { BaiCao } from '../bai-cao/game.ts';
import { bot as catTe } from '../cat-te/bot.ts';
import { CatTe } from '../cat-te/game.ts';
import { bot as lieng } from '../lieng/bot.ts';
import { Lieng } from '../lieng/game.ts';
import { bot as mauBinh } from '../mau-binh/bot.ts';
import { MauBinh } from '../mau-binh/game.ts';
import { netGame, roomMoves } from '../net-match.ts';
import { bot as phom } from '../phom/bot.ts';
import { Phom } from '../phom/game.ts';
import { bot as tienLen } from '../tien-len/bot.ts';
import { TienLen } from '../tien-len/game.ts';
import type { TurnGame } from '../turn-game.ts';
import { bot as xiLat } from '../xi-lat/bot.ts';
import { XiLat } from '../xi-lat/game.ts';
import { bot as xiTo } from '../xi-to/bot.ts';
import { XiTo } from '../xi-to/game.ts';

const sleep = () => new Promise((r) => setTimeout(r, 5));
type Any = any;
const open = (cards: number[]) => cards.every((c) => c >= 0);
const hidden = (cards: number[]) => cards.every((c) => c < 0);

/** `next`: ghế phải đi và nước của ghế đó, tính trên bàn chính ghế ấy thấy. */
const seatOfTurn = (bot: (s: Any) => Any) => (views: Any[]) => ({ seat: views[0].turn, move: bot(views[views[0].turn]) });
/** Game không theo lượt: ghế đầu tiên còn việc. */
const anySeat = (bot: (s: Any, isBot: (p: number) => boolean) => Any, waiting: (s: Any) => boolean[]) => (views: Any[]) => {
  const seat = waiting(views[0]).findIndex(Boolean);
  return { seat, move: bot(views[seat], () => true) };
};

const CASES: [TurnGame<Any>, (views: Any[]) => { seat: number; move: Any }][] = [
  [TienLen, seatOfTurn(tienLen)],
  [XiLat, seatOfTurn(xiLat)],
  [BaiCao, anySeat(baiCao, (s) => s.shown.map((v: boolean) => !v))],
  [Phom, seatOfTurn(phom)],
  [MauBinh, anySeat(mauBinh, (s) => s.done.map((d: unknown) => !d))],
  [CatTe, seatOfTurn(catTe)],
  [Lieng, seatOfTurn(lieng)],
  [XiTo, seatOfTurn(xiTo)],
];

for (const [turnBased, next] of CASES) {
  test(`${turnBased.name}: chơi hết ván trong phòng, bài người khác bị che`, async () => {
    const game = netGame<Any>(turnBased);
    const master = Local();
    const clients = ['0', '1', '2'].map((playerID) => Client<Any>({ game, numPlayers: 3, playerID, multiplayer: master, debug: false }));
    clients.forEach((c) => c.start());
    await sleep();
    const views = () => clients.map((c) => c.getState()!.G as Any);
    const moves = clients.map((c) => roomMoves(c, turnBased.seats));
    const check = () => views().forEach((v, seat) => {
      assert.ok(open(v.hands[seat]) || turnBased.name === 'xi-to', 'thấy bài của mình');
      if (v.over) return;
      v.hands.forEach((hand: number[], p: number) => {
        if (p === seat || v.shown?.[p]) return;
        // Xì tố: chỉ lá đầu úp.
        assert.ok(turnBased.name === 'xi-to' ? hand[0]! < 0 && open(hand.slice(1)) : hidden(hand), `ghế ${seat} thấy bài ghế ${p}`);
      });
      if (v.deck) assert.ok(hidden(v.deck), 'thấy nọc');
      for (const play of [...(v.plays ?? []), ...(turnBased.name === 'cat-te' ? v.last : [])]) assert.ok(play.up || play.card < 0, 'thấy lá úp');
    });

    const round = async () => {
      for (let i = 0; !views()[0].over; i++) {
        assert.ok(i < 300, 'ván không kết thúc');
        check();
        const { seat, move } = next(views());
        const before = clients[0]!.getState()!._stateID;
        const [name, ...args] = move;
        moves[seat]![name]!(...args);
        await sleep();
        assert.notEqual(clients[0]!.getState()!._stateID, before, `${name} của ghế ${seat} bị từ chối`);
      }
    };

    moves[0]!.redeal!();
    await sleep();
    await round();
    // Ván sau: tiến lên chia lại cả bàn, game khác dùng nút chia bài nên giữ điểm.
    moves[0]![turnBased.moves!.again ? 'again' : 'redeal']!();
    await sleep();
    await round();
    clients.forEach((c) => c.stop());
  });
}
