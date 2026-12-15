import { turnBrain } from '../bot.ts';
import type { BotMove } from '../bot.ts';
import { DIRS, run, SIZE, type State } from './rules.ts';

/** Giá trị của một chuỗi: càng dài, càng thoáng đầu càng cao. */
const worth = (n: number, ends: number) => {
  if (n >= 5) return 100000;
  if (ends === 0) return 0;
  return [0, 1, 10, 100, 1000][n]! * (ends === 2 ? 10 : 1);
};

/** Điểm nếu `seat` đánh vào ô trống `at`. */
function value(board: number[], at: number, seat: number): number {
  let total = 0;
  for (const [dx, dy] of DIRS) {
    const a = run(board, at, seat, dx, dy);
    const b = run(board, at, seat, -dx, -dy);
    total += worth(a.n + b.n + 1, Number(a.open) + Number(b.open));
  }
  return total;
}

const near = (board: number[], at: number) => {
  const x = at % SIZE;
  const y = Math.floor(at / SIZE);
  for (let j = Math.max(0, y - 2); j <= Math.min(SIZE - 1, y + 2); j++) {
    for (let i = Math.max(0, x - 2); i <= Math.min(SIZE - 1, x + 2); i++) if (board[j * SIZE + i] !== -1) return true;
  }
  return false;
};

/** Ăn ngay thì ăn, không thì chặn, rồi cân giữa tấn công và phòng thủ ở các ô gần quân đã đánh. */
export function bot(s: State): BotMove {
  const mid = (SIZE >> 1) * SIZE + (SIZE >> 1);
  if (s.board.every((c) => c === -1)) return ['place', mid];
  let best = -1;
  let score = -Infinity;
  s.board.forEach((c, at) => {
    if (c !== -1 || !near(s.board, at)) return;
    const v = value(s.board, at, s.turn) * 1.05 + value(s.board, at, 1 - s.turn) - Math.abs(at % SIZE - 7) / 100 + Math.random() / 50;
    if (v > score) {
      score = v;
      best = at;
    }
  });
  return ['place', best < 0 ? s.board.indexOf(-1) : best];
}

export const brain = turnBrain(bot);
