// Phần chung của cờ vua và cờ tướng: bàn là mảng ô, '' là trống, chữ hoa đi trước (ghế 0).
export interface Step {
  from: number;
  to: number;
  promo?: string;
}

export const sideOf = (piece: string): number => (piece === piece.toUpperCase() ? 0 : 1);

/** Đọc phần thế cờ kiểu FEN: số là số ô trống. */
export const parse = (fen: string): string[] =>
  fen.split('/').flatMap((row) => [...row].flatMap((ch) => (ch >= '1' && ch <= '9' ? Array<string>(Number(ch)).fill('') : [ch])));

/** Máy đánh cờ: negamax cắt tỉa alpha-beta. `score` và `none` tính theo bên đang tới lượt. */
export function bestStep<S>(state: S, rules: {
  legalMoves: (s: S) => Step[];
  advance: (s: S, m: Step) => S;
  score: (s: S) => number;
  none: (s: S) => number; // điểm khi hết nước đi
}, depth = 3): Step | null {
  const search = (s: S, d: number, alpha: number, beta: number): number => {
    if (d === 0) return rules.score(s);
    const moves = rules.legalMoves(s);
    if (!moves.length) return rules.none(s) * (d + 1); // chiếu hết càng sớm càng nặng
    for (const m of moves) {
      alpha = Math.max(alpha, -search(rules.advance(s, m), d - 1, -beta, -alpha));
      if (alpha >= beta) break;
    }
    return alpha;
  };
  let best: Step | null = null;
  let top = -Infinity;
  // Xáo trước để các nước ngang điểm không lặp lại mãi.
  for (const m of [...rules.legalMoves(state)].sort(() => Math.random() - 0.5)) {
    const value = -search(rules.advance(state, m), depth - 1, -Infinity, -top);
    if (value > top) [best, top] = [m, value];
  }
  return best;
}
