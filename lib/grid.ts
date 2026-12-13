// Phần chung của cờ vua và cờ tướng: bàn là mảng ô, '' là trống, chữ hoa đi trước (ghế 0).
import { search } from './search.ts';

export interface Step {
  from: number;
  to: number;
  promo?: string;
}

export const sideOf = (piece: string): number => (piece === piece.toUpperCase() ? 0 : 1);

/** Đọc phần thế cờ kiểu FEN: số là số ô trống. */
export const parse = (fen: string): string[] =>
  fen.split('/').flatMap((row) => [...row].flatMap((ch) => (ch >= '1' && ch <= '9' ? Array<string>(Number(ch)).fill('') : [ch])));

/** Máy đánh cờ. `score` và `none` tính theo bên đang tới lượt, `capture` là giá trị nước ăn quân. */
export function bestStep<S extends { board: string[]; turn: number }>(state: S, rules: {
  legalMoves: (s: S) => Step[];
  advance: (s: S, m: Step) => S;
  score: (s: S) => number;
  none: (s: S) => number; // điểm khi hết nước đi
  capture: (victim: string) => number;
}, limits: { maxDepth?: number; ms?: number } = {}): Step | null {
  return search(state, state.turn, {
    moves: rules.legalMoves,
    apply: rules.advance,
    score: rules.score,
    stuck: rules.none,
    noisy: (s, m) => (s.board[m.to] ? rules.capture(s.board[m.to]!) : 0),
  }, limits);
}
