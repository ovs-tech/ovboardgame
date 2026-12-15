// Cờ caro: hai người lần lượt đánh vào ô của bàn 15×15, ai nối được 5 quân liền hàng trước thì thắng.
export const SIZE = 15;
export const WIN = 5;

export type State = {
  board: number[]; // SIZE×SIZE ô, -1 là trống, còn lại là ghế đã đánh
  turn: number;
  last: number | null;
  line: number[] | null; // các ô của hàng thắng
  winner: number | null;
  over: boolean;
};

export const newGame = (): State => ({ board: Array(SIZE * SIZE).fill(-1), turn: 0, last: null, line: null, winner: null, over: false });

export const DIRS: [number, number][] = [[1, 0], [0, 1], [1, 1], [1, -1]];

/** Đếm quân cùng ghế liền nhau từ `at` theo hướng (dx, dy); `end` là ô ngay sau chuỗi (trống thì còn mở). */
export function run(board: number[], at: number, seat: number, dx: number, dy: number): { n: number; open: boolean } {
  let x = (at % SIZE) + dx;
  let y = Math.floor(at / SIZE) + dy;
  let n = 0;
  while (x >= 0 && y >= 0 && x < SIZE && y < SIZE && board[y * SIZE + x] === seat) {
    n++;
    x += dx;
    y += dy;
  }
  return { n, open: x >= 0 && y >= 0 && x < SIZE && y < SIZE && board[y * SIZE + x] === -1 };
}

/** Hàng 5 trở lên đi qua ô `at` (đã có quân của `seat`), hoặc null. */
export function lineAt(board: number[], at: number, seat: number): number[] | null {
  const x0 = at % SIZE;
  const y0 = Math.floor(at / SIZE);
  for (const [dx, dy] of DIRS) {
    const a = run(board, at, seat, dx, dy);
    const b = run(board, at, seat, -dx, -dy);
    if (a.n + b.n + 1 >= WIN) {
      return Array.from({ length: a.n + b.n + 1 }, (_, i) => (y0 + (i - b.n) * dy) * SIZE + x0 + (i - b.n) * dx);
    }
  }
  return null;
}

export function place(s: State, at: number): State {
  if (s.over || !Number.isInteger(at) || at < 0 || at >= SIZE * SIZE || s.board[at] !== -1) return s;
  const board = s.board.map((c, i) => (i === at ? s.turn : c));
  const line = lineAt(board, at, s.turn);
  if (line) return { ...s, board, last: at, line, winner: s.turn, over: true };
  if (board.every((c) => c !== -1)) return { ...s, board, last: at, over: true };
  return { ...s, board, last: at, turn: 1 - s.turn };
}
