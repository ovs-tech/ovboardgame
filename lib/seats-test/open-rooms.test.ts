// Phòng nhiều máy của các game còn lại: mỗi máy đi bằng bot trên đúng phần bàn mình được thấy,
// và không thấy phần người khác.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Client } from 'boardgame.io/client';
import { Local } from 'boardgame.io/multiplayer';
import { actor as bomActor, bot as bom } from '../bom-hen-gio/bot.ts';
import { BomHenGio } from '../bom-hen-gio/game.ts';
import { bot as banThuyen } from '../ban-thuyen/bot.ts';
import { BanThuyen } from '../ban-thuyen/game.ts';
import { bot as caro } from '../caro/bot.ts';
import { Caro } from '../caro/game.ts';
import { bot as caNgua } from '../ca-ngua/bot.ts';
import { CaNguaRoom, toState } from '../ca-ngua/game.ts';
import { legalMoves } from '../ca-ngua/rules.ts';
import { bot as coTuong } from '../co-tuong/bot.ts';
import { CoTuong } from '../co-tuong/game.ts';
import { bot as coVua } from '../co-vua/bot.ts';
import { CoVua } from '../co-vua/game.ts';
import { actor as daoActor, bot as dao } from '../dao-hoang/bot.ts';
import { DaoHoang } from '../dao-hoang/game.ts';
import { bot as dauSung } from '../dau-sung/bot.ts';
import { DauSung } from '../dau-sung/game.ts';
import { bot as ghepDat } from '../ghep-dat/bot.ts';
import { GhepDat } from '../ghep-dat/game.ts';
import { bot as giuAi } from '../giu-ai/bot.ts';
import { GiuAi } from '../giu-ai/game.ts';
import { bot as choNoi } from '../cho-noi/bot.ts';
import { ChoNoi } from '../cho-noi/game.ts';
import { bot as kyQuan } from '../ky-quan/bot.ts';
import { KyQuan } from '../ky-quan/game.ts';
import { bot as songThanh } from '../song-thanh/bot.ts';
import { SongThanh } from '../song-thanh/game.ts';
import { actor as lapActor, bot as lapBan } from '../lap-ban/bot.ts';
import { LapBan } from '../lap-ban/game.ts';
import { bot as langNghe } from '../lang-nghe/bot.ts';
import { LangNghe } from '../lang-nghe/game.ts';
import { bot as latGach } from '../lat-gach/bot.ts';
import { LatGach } from '../lat-gach/game.ts';
import { bot as mamCom } from '../mam-com/bot.ts';
import { MamCom } from '../mam-com/game.ts';
import { bot as matTham } from '../mat-tham/bot.ts';
import { MatTham } from '../mat-tham/game.ts';
import { netGame, roomMoves } from '../net-match.ts';
import { bot as oAnQuan } from '../o-an-quan/bot.ts';
import { OAnQuan } from '../o-an-quan/game.ts';
import { bot as phoCho } from '../pho-cho/bot.ts';
import { PhoCho } from '../pho-cho/game.ts';
import { bot as rutGo } from '../rut-go/bot.ts';
import { RutGo } from '../rut-go/game.ts';
import { bot as sacMau } from '../sac-mau/bot.ts';
import { SacMau } from '../sac-mau/game.ts';
import { bot as thapDen } from '../thap-den/bot.ts';
import { ThapDen } from '../thap-den/game.ts';
import { bot as thoNgoc } from '../tho-ngoc/bot.ts';
import { ThoNgoc } from '../tho-ngoc/game.ts';
import { bot as tiPhu } from '../ti-phu/bot.ts';
import { TiPhu } from '../ti-phu/game.ts';
import { actor as yeuActor, bot as yeu } from '../tru-yeu/bot.ts';
import { TruYeu } from '../tru-yeu/game.ts';
import { TranhMong } from '../tranh-mong/game.ts';
import type { TurnGame } from '../turn-game.ts';

type Any = any;
const sleep = () => new Promise((r) => setTimeout(r, 2));
const hidden = (list: number[]) => list.every((c) => c < 0);
const blank = (list: string[]) => list.every((k) => k === 'an');
const others = <T>(list: T[], seat: number) => list.filter((_, p) => p !== seat);

interface Case {
  game: TurnGame<Any>;
  players: number;
  /** Ghế phải đi và nước của ghế đó, tính trên bàn chính ghế ấy thấy. */
  next: (views: Any[], turn: number) => { seat: number; move: Any[] };
  /** Phần bí mật mà ghế `seat` không được thấy. */
  secret?: (v: Any, seat: number) => boolean;
  /** Game bot chơi lâu mới hết: chỉ đi chừng này nước. */
  steps?: number;
}

const byTurn = (bot: (s: Any) => Any) => (views: Any[], turn: number) => ({ seat: turn, move: bot(views[turn]) });
const byActor = (actor: (s: Any) => number, bot: (s: Any) => Any) => (views: Any[]) => {
  const seat = actor(views[0]);
  return { seat, move: bot(views[seat]) };
};

const CASES: Case[] = [
  { game: CoVua, players: 2, next: byTurn(coVua), steps: 30 },
  { game: CoTuong, players: 2, next: byTurn(coTuong), steps: 30 },
  { game: OAnQuan, players: 2, next: byTurn(oAnQuan) },
  { game: RutGo, players: 3, next: byTurn(rutGo) },
  { game: TiPhu, players: 3, next: byTurn(tiPhu) },
  { game: PhoCho, players: 3, next: byTurn(phoCho) },
  { game: ChoNoi, players: 3, next: byTurn(choNoi) },
  { game: LatGach, players: 3, next: byTurn(latGach), secret: (v) => hidden(v.bag) },
  { game: GhepDat, players: 3, next: byTurn(ghepDat), secret: (v) => hidden(v.bag) },
  { game: SacMau, players: 3, next: byTurn(sacMau), secret: (v, s) => hidden(v.deck) && others(v.hands as number[][], s).every(hidden) },
  { game: SacMau, players: 2, next: byTurn(sacMau), secret: (v, s) => hidden(v.deck) && others(v.hands as number[][], s).every(hidden) },
  { game: BomHenGio, players: 3, next: byActor(bomActor, bom), secret: (v, s) => blank(v.deck) && others(v.hands as string[][], s).every(blank) },
  {
    game: DauSung, players: 4, next: byActor((s) => s.pending?.queue[0] ?? s.turn, dauSung),
    secret: (v, s) => blank(v.deck) && others(v.players as Any[], s).every((p) => blank(p.hand) && ['an', 'canhsat', p.life ? 'canhsat' : p.role].includes(p.role)),
  },
  { game: KyQuan, players: 3, next: byTurn(kyQuan), secret: (v, s) => others(v.hands as number[][], s).every(hidden) && others(v.choices as Any[], s).every((c) => !c || c.card === -1) },
  { game: LangNghe, players: 3, next: byTurn(langNghe), steps: 600, secret: (v, s) => hidden(v.pile) && others(v.players as Any[], s).every((p) => hidden(p.hand) && hidden(p.deck)) },
  { game: MamCom, players: 3, next: byTurn(mamCom), secret: (v, s) => hidden(v.bag) && others(v.hands as number[][], s).every(hidden) && others(v.picks as Any[], s).every((d) => d === null || d === -1) },
  { game: TruYeu, players: 3, next: byActor((s) => yeuActor(s)!, yeu), secret: (v) => hidden(v.pool) && (v.decks as number[][]).every(hidden) && (v.beasts as number[][]).every(hidden) },
  { game: ThapDen, players: 3, next: byTurn(thapDen), secret: (v, s) => others(v.hands as number[][], s).every(hidden) },
  { game: Caro, players: 2, next: byTurn(caro) },
  { game: SongThanh, players: 2, next: byTurn(songThanh), steps: 80 },
  {
    // Hai bên xếp thuyền cùng lúc; máy xếp thay rồi bắn. Ghế kia chỉ thấy ô thuyền đã bị bắn trúng.
    game: BanThuyen, players: 2,
    next: (views, turn) => {
      if (views[0].phase === 'ban') return { seat: turn, move: banThuyen(views[turn], () => true)! };
      // Xếp thuyền: mỗi ghế tự xếp trên bàn của mình.
      const seat = views.findIndex((v, p) => !v.ready[p]);
      return { seat, move: banThuyen(views[seat], (p) => p === seat)! };
    },
    secret: (v, s) => (v.fleets as number[][]).every((f, p) => p === s || f.every((c, i) => c === 0 || v.hits[p][i] === 2)),
  },
  { game: GiuAi, players: 2, next: byTurn(giuAi), secret: (v, s) => hidden(v.deck) && others(v.hands as number[][], s).every(hidden) },
  { game: MatTham, players: 3, next: byTurn(matTham), secret: (v, s) => others(v.hands as Any[][], s).every((h) => h.every((t) => t.shown || t.card >= 1000)) },
  {
    game: DaoHoang, players: 3, next: byActor(daoActor, dao), steps: 1500,
    secret: (v, s) => others(v.players as Any[], s).every((p) => blank(p.devs) && blank(p.fresh) && p.res.slice(1).every((n: number) => n === 0)) && blank(v.devs),
  },
  { game: LapBan, players: 3, next: byActor(lapActor, lapBan), steps: 1500 },
  { game: ThoNgoc, players: 3, next: byTurn(thoNgoc), secret: (v, s) => (v.decks as number[][]).every(hidden) && others(v.players as Any[], s).every((p) => hidden(p.held)) },
  {
    // Không có bot: lấy lá đầu tiên đi được.
    game: TranhMong, players: 3, steps: 400,
    next: (views, turn) => {
      const v = views[turn];
      const move = v.phase === 'ke' ? ['tell', v.hands[turn][0], 'câu']
        : v.phase === 'gop' ? ['offer', v.hands[turn][0]]
        : v.phase === 'doan' ? ['vote', v.table.find((t: Any) => t.by !== turn).card]
        : ['proceed'];
      return { seat: turn, move };
    },
    secret: (v, s) => others(v.hands as number[][], s).every(hidden)
      && (v.phase === 'mo' || v.table.every((t: Any) => t.by === s || (t.by === -1 && (v.phase !== 'gop' || t.card < 0)))),
  },
];

async function room(game: Any, players: number) {
  const master = Local();
  const clients = Array.from({ length: players }, (_, p) => Client<Any>({ game, numPlayers: players, playerID: String(p), multiplayer: master, debug: false }));
  clients.forEach((c) => c.start());
  await sleep();
  return clients;
}

for (const { game, players, next, secret, steps } of CASES) {
  test(`${game.name}: chơi trong phòng`, async () => {
    const clients = await room(netGame<Any>(game), players);
    const views = () => clients.map((c) => c.getState()!.G as Any);
    const moves = clients.map((c) => roomMoves(c, game.seats));
    moves[0]!.redeal!();
    await sleep();
    assert.ok(!views()[0].waiting, 'chưa chia được ván');
    for (let i = 0; !views()[0].over; i++) {
      if (steps !== undefined && i >= steps) break;
      assert.ok(i < 3000, 'ván không kết thúc');
      if (secret) views().forEach((v, seat) => { if (!v.over) assert.ok(secret(v, seat), `ghế ${seat} thấy bí mật ở nước ${i}`); });
      const turn = Number(clients[0]!.getState()!.ctx.currentPlayer);
      const { seat, move } = next(views(), turn);
      const before = clients[0]!.getState()!._stateID;
      const [name, ...args] = move;
      moves[seat]![name]!(...args);
      await sleep();
      assert.notEqual(clients[0]!.getState()!._stateID, before, `${name} của ghế ${seat} bị từ chối (nước ${i})`);
    }
    clients.forEach((c) => c.stop());
  });
}

test('tham số trống ở cuối không được gửi đi (qua mạng sẽ thành null)', () => {
  const sent: unknown[][] = [];
  const client = { playerID: '0', moves: { move: (...args: unknown[]) => sent.push(args) }, getState: () => ({ G: {}, ctx: { currentPlayer: '0' } }) };
  roomMoves(client).move!(52, 36, undefined);
  assert.deepEqual(sent, [[52, 36]]);
});

test('ca-ngua: chơi hết ván trong phòng rồi chơi ván mới', async () => {
  const clients = await room(netGame<Any>(CaNguaRoom, { dice: 1 }), 3);
  const moves = clients.map((c) => roomMoves(c, CaNguaRoom.seats));
  const state = () => clients[0]!.getState()!;
  moves[0]!.redeal!();
  await sleep();
  for (let i = 0; state().G.winner === null; i++) {
    assert.ok(i < 5000, 'ván không kết thúc');
    const s = toState(state().G, state().ctx);
    const seat = s.turn;
    const before = state()._stateID;
    // Máy khác không đi được.
    moves[(seat + 1) % 3]!.rollDie!();
    if (s.dice === null) moves[seat]!.rollDie!();
    else if (legalMoves(s).length) moves[seat]!.moveHorse!(caNgua(s));
    else moves[seat]!.skip!();
    await sleep();
    assert.equal(state()._stateID, before + 1);
  }
  moves[0]!.redeal!();
  await sleep();
  assert.equal(state().G.winner, null);
  assert.equal(state().ctx.currentPlayer, '0');
  clients.forEach((c) => c.stop());
});
