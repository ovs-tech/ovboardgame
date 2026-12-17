import assert from 'node:assert/strict';
import test from 'node:test';
import { GAMES } from '../../app/games.ts';
import { CARRY, ends, roundOf, standings, teamWins, type Round } from './session.ts';

const round = (winners: number[], points: number[] | null = null): Round => ({ names: ['An', 'Bình'], winners, points });

test('game chia ván mới giữ điểm đúng là các game có `again`', async () => {
  const again: string[] = [];
  for (const g of GAMES) {
    const game = Object.values(await import(`../${g.slug}/game.ts`)).find((v: any) => v?.moves) as any; // eslint-disable-line @typescript-eslint/no-explicit-any
    if (game.moves.again) again.push(g.slug);
  }
  assert.deepEqual(again.sort(), [...CARRY].sort());
});

test('điểm cộng dồn theo ván, riêng game bài lấy tổng trong state', () => {
  const rounds = [round([0], [5, 1]), round([1], [2, 9])];
  assert.deepEqual(standings('pho-cho', rounds).map((r) => [r.name, r.wins, r.points]), [['Bình', 1, 10], ['An', 1, 7]]);
  assert.deepEqual(standings('phom', rounds).map((r) => [r.name, r.points]), [['Bình', 9], ['An', 2]]);
});

test('đứng đầu, đứng chót và hoà cả lượt', () => {
  assert.deepEqual(ends('caro', [round([0]), round([0])]), { won: ['An'], lost: ['Bình'] });
  assert.deepEqual(ends('caro', [round([0]), round([1])]), { won: [], lost: [] });
});

test('thắng theo phe thì đếm theo phe', () => {
  const s = { over: true, winner: 'wolf' };
  const r = roundOf('ma-soi', s, 5)!;
  assert.deepEqual(standings('ma-soi', [r, r]), []);
  assert.deepEqual(teamWins([r, r]), [['Phe sói', 2]]);
  assert.deepEqual(ends('ma-soi', [r, r]), { won: ['Phe sói'], lost: [] });
});

test('nội gián biết ghế nào thắng theo vai', () => {
  const r = roundOf('noi-gian', { over: true, winner: 'gian', roles: ['ta', 'gian', 'ta', 'gian', 'ta'] }, 5)!;
  assert.deepEqual(r.winners, [1, 3]);
});
