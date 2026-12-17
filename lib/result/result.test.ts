import assert from 'node:assert/strict';
import test from 'node:test';
import { Client } from 'boardgame.io/client';
import { seatMoves } from '../use-local-match.ts';
import { detailOf } from './detail.ts';
import { GAMES } from '../../app/games.ts';
import { MASCOTS, MOODS, quips } from './quips.ts';
import { OWN_REPORT, resultOf } from './result.ts';
import { wrap } from './wrap.ts';

/** Cho máy chơi mọi ghế tới hết ván (hoặc hết số nước cho phép). */
async function played(slug: string, count: number) {
  const { brain } = await import(`../${slug}/bot.ts`);
  const game = Object.values(await import(`../${slug}/game.ts`)).find((v: any) => v?.moves) as any; // eslint-disable-line @typescript-eslint/no-explicit-any
  // Bỏ `view`: client thử nhìn cả bàn, không thì máy đi theo bài đã bị giấu.
  const client = Client({ game: { ...game, playerView: undefined }, numPlayers: count });
  client.start();
  const moves = seatMoves(client as never, game.seats);
  for (let i = 0; i < 5000; i++) {
    const s = client.getState()!.G as any; // eslint-disable-line @typescript-eslint/no-explicit-any
    if (s.over) return s;
    const step = brain(s, () => true);
    if (step) moves[step[0]]!(...step.slice(1));
    // Chỗ máy đứng chờ người bấm: sang lượt, hoặc đi hộ đội Đỏ của mật danh.
    else if (s.phase === 'mo' || s.phase === 'result') moves.proceed!();
    else if (slug === 'mat-danh') s.clue ? moves.guess!(s.shown.indexOf(false)) : moves.hint!('zzz', 1);
    else break;
  }
  return client.getState()!.G as any; // eslint-disable-line @typescript-eslint/no-explicit-any
}

test('chưa xong ván thì chưa có kết quả', () => {
  assert.equal(resultOf('caro', { over: false }, 2), null);
});

test('mọi game không có biên bản riêng đều đọc được kết quả', () => {
  for (const g of GAMES.filter((g) => !OWN_REPORT.includes(g.slug))) {
    const s = { over: true, winner: 0, winners: [0], loser: 1, win: true, result: { winner: 0, u: false }, ranking: [0, 1], points: [3, -3], dealer: 0, hands: [[0, 1, 2], [3, 4, 5]] };
    if (g.slug !== 'phom') delete (s as { result?: unknown }).result;
    assert.ok(resultOf(g.slug, s, 2), g.slug);
  }
});

test('thắng, thua, hoà và thắng theo phe', () => {
  assert.deepEqual(resultOf('caro', { over: true, winner: 1 }, 2), { winners: [1], losers: [0] });
  assert.deepEqual(resultOf('co-vua', { over: true, winner: null }, 2), { winners: [], losers: [] });
  assert.deepEqual(resultOf('rut-go', { over: true, loser: 2, players: 3 }, 3), { winners: [0, 1], losers: [2] });
  assert.deepEqual(resultOf('tru-yeu', { over: true, win: false }, 2), { winners: [], losers: [0, 1] });
  assert.deepEqual(resultOf('tien-len', { over: true, ranking: [2, 0, 1] }, 3), { winners: [2], losers: [0, 1] });
  assert.equal(resultOf('dau-sung', { over: true, winner: 'Bọn cướp' }, 4)!.team, 'Bọn cướp');
});

test('mỗi linh vật có đủ bốn câu cho từng kiểu', () => {
  for (const m of MASCOTS) {
    for (const mood of MOODS) {
      const lines = quips(m, mood, 'Nguyễn Văn A');
      assert.equal(lines.length, 4);
      for (const line of lines) {
        assert.match(line, /Nguyễn Văn A/);
        assert.ok(wrap(line, 30).length <= 3, `tràn khung thẻ: ${line}`);
      }
    }
  }
});

test('ngắt dòng theo bề rộng, chữ Hán ngắt được giữa câu', () => {
  assert.deepEqual(wrap('một hai ba bốn', 7), ['một hai', 'ba bốn']);
  assert.deepEqual(wrap('你赢了你赢了。', 8), ['你赢了你', '赢了。']);
});

test('mọi game: chơi hết một ván thật thì ra được biên bản', async (t) => {
  for (const g of GAMES.filter((g) => !OWN_REPORT.includes(g.slug) && !['lo-to', 'co-vua', 'co-tuong'].includes(g.slug))) { // lô tô không có máy chơi; máy cờ vua, cờ tướng tự đấu mất hàng phút
    await t.test(g.slug, async () => {
      const s = await played(g.slug, g.min);
      assert.equal(s.over, true, 'máy chơi không xong ván');
      assert.ok(resultOf(g.slug, s, g.min));
      for (let p = 0; p < g.min; p++) assert.doesNotMatch(detailOf(g.slug, s, p), /undefined|NaN/);
    });
  }
});
