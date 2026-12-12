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
