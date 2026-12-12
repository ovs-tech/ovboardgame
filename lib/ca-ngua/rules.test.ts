import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GATE, STAIR, YARD, current, legalMoves, DEFAULTS, newGame, pass, play, roll, type Options, type State } from './rules.ts';

const setup = (red: number[], yellow: number[] = [YARD, YARD, YARD, YARD]): State => {
  const s = newGame(2);
  s.horses[0] = red;
  s.horses[2] = yellow;
  return s;
};
const Y = YARD;

test('chỉ ra quân khi đổ 1 hoặc 6', () => {
  for (const d of [2, 3, 4, 5]) assert.equal(legalMoves(roll(newGame(2), d)).length, 0);
  for (const d of [1, 6]) assert.equal(legalMoves(roll(newGame(2), d)).length, 1);
});

test('đổ 1/6 được đổ tiếp, số khác thì chuyển lượt', () => {
  assert.equal(current(play(roll(newGame(2), 6), 0)), 0);
  assert.equal(current(pass(roll(newGame(2), 3))), 2);
});

test('không nhảy qua ngựa khác', () => {
  const s = roll(setup([0, 2, Y, Y]), 3);
  assert.deepEqual(legalMoves(s).map((m) => m.horse), [1]);
});

test('đến đúng ô thì đá ngựa đối phương', () => {
  // vàng ở vị trí 31 của nó = ô chung (28+31)%56 = 3
  const s = play(roll(setup([0, Y, Y, Y], [31, Y, Y, Y]), 3), 0);
  assert.equal(s.horses[0]![0], 3);
  assert.equal(s.horses[2]![0], Y);
});

test('ra quân đá ngựa đang đứng ở ô xuất quân', () => {
  const s = play(roll(setup([Y, Y, Y, Y], [28, Y, Y, Y]), 6), 0);
  assert.equal(s.horses[2]![0], Y);
});

test('phải vào đúng cửa chuồng', () => {
  assert.equal(legalMoves(roll(setup([GATE - 2, Y, Y, Y]), 3)).length, 0);
  assert.equal(legalMoves(roll(setup([GATE - 2, Y, Y, Y]), 2))[0]!.to, GATE);
});

test('leo thang theo mặt xúc xắc, không vượt ngựa phía trên', () => {
  assert.equal(legalMoves(roll(setup([GATE, Y, Y, Y]), 4))[0]!.to, STAIR + 4);
  assert.equal(legalMoves(roll(setup([GATE, STAIR + 3, Y, Y]), 4)).filter((m) => m.from === GATE).length, 0);
});

test('thắng khi đủ bậc 3-6', () => {
  const s = play(roll(setup([GATE, STAIR + 4, STAIR + 5, STAIR + 6]), 3), 0);
  assert.equal(s.winner, 0);
});

const rules = (s: State, options: Partial<Options>): State => ({ ...s, options: { ...DEFAULTS, ...options } });

test('2 xí ngầu: đi theo tổng, đôi hoặc 1+6 mới ra quân và đổ thêm', () => {
  const two = rules(newGame(2), { dice: 2 });
  for (const d of [[3, 3], [1, 6], [6, 1]]) assert.equal(legalMoves(roll(two, ...d)).length, 1);
  assert.equal(legalMoves(roll(two, 2, 4)).length, 0);
  assert.equal(current(pass(roll(two, 2, 4))), 2);
  assert.equal(legalMoves(roll(rules(setup([0, Y, Y, Y]), { dice: 2 }), 5, 4))[0]!.to, 9);
  assert.equal(legalMoves(roll(rules(setup([GATE, Y, Y, Y]), { dice: 2 }), 5, 4)).length, 0); // thang chỉ có 6 bậc
  assert.equal(legalMoves(roll(rules(setup([GATE - 1, Y, Y, Y]), { dice: 2 }), 2, 4))[0]!.to, GATE);
});

test('tuỳ chọn: chỉ 6, nhảy qua ngựa, chơi nhanh, không đá ở ô xuất quân', () => {
  assert.equal(legalMoves(roll(rules(newGame(2), { onlySix: true }), 1)).length, 0);
  assert.equal(legalMoves(roll(rules(newGame(2), { dice: 2, onlySix: true }), 1, 6)).length, 0);
  assert.deepEqual(legalMoves(roll(rules(setup([0, 2, Y, Y]), { jump: true }), 3)).map((m) => m.horse), [0, 1]);
  assert.equal(play(roll(rules(setup([GATE, STAIR + 6, Y, Y]), { quick: true }), 5), 0).winner, 0);
  assert.equal(legalMoves(roll(rules(setup([Y, Y, Y, Y], [28, Y, Y, Y]), { kickStart: false }), 6)).length, 0);
});

test('1000 ván ngẫu nhiên đều kết thúc, không hai ngựa chung ô', () => {
  let seed = 1;
  const rnd = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
  for (let g = 0; g < 1000; g++) {
    // Xoay vòng đủ 32 tổ hợp cài đặt.
    let s = newGame(([2, 3, 4] as const)[g % 3]!, {
      dice: g & 1 ? 2 : 1, onlySix: !!(g & 2), jump: !!(g & 4), quick: !!(g & 8), kickStart: !!(g & 16),
    });
    for (let i = 0; s.winner === null; i++) {
      assert.ok(i < 100000, `ván ${g} bị kẹt`);
      s = roll(s, ...Array.from({ length: s.options.dice }, () => rnd(6) + 1));
      const moves = legalMoves(s);
      s = moves.length ? play(s, moves[rnd(moves.length)]!.horse) : pass(s);
      const cells = s.players.flatMap((c) =>
        s.horses[c]!.filter((p) => p !== Y).map((p) => (p >= STAIR ? `${c}:${p}` : `t${(c * 14 + p) % 56}`)),
      );
      assert.equal(new Set(cells).size, cells.length);
    }
  }
});

test('bàn cờ: 56 ô liền nhau, thang nối đúng cửa chuồng', async () => {
  const { TRACK_CELLS, stairCell, horseCell } = await import('./board.ts');
  assert.equal(new Set(TRACK_CELLS.map(String)).size, 56);
  TRACK_CELLS.forEach(([x, y], i) => {
    const [a, b] = TRACK_CELLS[(i + 1) % 56]!;
    assert.equal(Math.abs(a - x) + Math.abs(b - y), 1, `ô ${i}`);
  });
  for (const c of [0, 1, 2, 3] as const) {
    const [gx, gy] = horseCell(c, 0, GATE);
    const [sx, sy] = stairCell(c, 1);
    assert.equal(Math.abs(gx - sx) + Math.abs(gy - sy), 1);
  }
});
