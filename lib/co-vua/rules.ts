// Luật cờ vua: hàm thuần. Ô = hàng * 8 + cột, hàng 0 là phía đen.
import { parse, sideOf, type Step } from '../grid.ts';

export type State = {
  board: string[];
  turn: number; // 0 trắng, 1 đen
  castle: string; // quyền nhập thành còn lại, kiểu FEN
  ep: number; // ô bắt tốt qua đường, -1 nếu không
  quiet: number; // số nửa nước không ăn quân, không đi tốt
  seen: string[]; // thế cờ đã gặp, để tính lặp 3 lần
  last: Step | null;
  over: boolean;
  winner: number | null;
};

export const newGame = (fen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR'): State => ({
  board: parse(fen), turn: 0, castle: 'KQkq', ep: -1, quiet: 0, seen: [], last: null, over: false, winner: null,
});

const ORTHO = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const ALL = [...ORTHO, ...DIAG];
const KNIGHT = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
const at = (r: number, c: number) => (r >= 0 && r < 8 && c >= 0 && c < 8 ? r * 8 + c : -1);

/** Các ô quân ở `from` với tới được (chưa xét chiếu, nhập thành). */
function reach(board: string[], from: number, ep: number): number[] {
  const piece = board[from]!;
  const side = sideOf(piece);
  const r = from >> 3;
  const c = from % 8;
  const out: number[] = [];
  const free = (to: number) => to >= 0 && (!board[to] || sideOf(board[to]!) !== side);
  const kind = piece.toUpperCase();
  if (kind === 'P') {
    const dir = side === 0 ? -1 : 1;
    const one = at(r + dir, c);
    if (one >= 0 && !board[one]) {
      out.push(one);
      const two = at(r + 2 * dir, c);
      if (r === (side === 0 ? 6 : 1) && !board[two]) out.push(two);
    }
    for (const dc of [-1, 1]) {
      const to = at(r + dir, c + dc);
      if (to >= 0 && (to === ep || (board[to] && sideOf(board[to]!) !== side))) out.push(to);
    }
  } else if (kind === 'N' || kind === 'K') {
    for (const [dr, dc] of kind === 'N' ? KNIGHT : ALL) {
      const to = at(r + dr!, c + dc!);
      if (free(to)) out.push(to);
    }
  } else {
    for (const [dr, dc] of kind === 'R' ? ORTHO : kind === 'B' ? DIAG : ALL) {
      for (let i = 1; ; i++) {
        const to = at(r + dr! * i, c + dc! * i);
        if (!free(to)) break;
        out.push(to);
        if (board[to]) break;
      }
    }
  }
  return out;
}

const attacked = (board: string[], square: number, by: number) =>
  board.some((p, i) => p && sideOf(p) === by && reach(board, i, -1).includes(square));

export const inCheck = (board: string[], side: number) =>
  attacked(board, board.indexOf(side === 0 ? 'K' : 'k'), 1 - side);

/** Đặt quân lên bàn, kể cả xe khi nhập thành, tốt bị bắt qua đường và phong cấp. */
function apply(s: State, { from, to, promo }: Step): string[] {
  const board = [...s.board];
  const piece = board[from]!;
  const kind = piece.toUpperCase();
  if (kind === 'P' && to === s.ep) board[(from & ~7) + (to % 8)] = '';
  if (kind === 'K' && Math.abs(to - from) === 2) {
    const [rookFrom, rookTo] = to > from ? [from + 3, from + 1] : [from - 4, from - 1];
    board[rookTo] = board[rookFrom]!;
    board[rookFrom] = '';
  }
  board[to] = promo ? (sideOf(piece) === 0 ? promo.toUpperCase() : promo.toLowerCase()) : piece;
  board[from] = '';
  return board;
}

export function legalMoves(s: State): Step[] {
  const moves: Step[] = [];
  s.board.forEach((piece, from) => {
    if (!piece || sideOf(piece) !== s.turn) return;
    for (const to of reach(s.board, from, s.ep)) {
      if (piece.toUpperCase() === 'P' && (to < 8 || to >= 56)) {
        for (const promo of ['q', 'r', 'b', 'n']) moves.push({ from, to, promo });
      } else moves.push({ from, to });
    }
  });
  const home = s.turn === 0 ? 60 : 4;
  const [short, long] = s.turn === 0 ? ['K', 'Q'] : ['k', 'q'];
  const rook = s.turn === 0 ? 'R' : 'r';
  const safe = (...squares: number[]) => squares.every((q) => !attacked(s.board, q, 1 - s.turn));
  if (s.castle.includes(short) && s.board[home + 3] === rook && !s.board[home + 1] && !s.board[home + 2] && safe(home, home + 1, home + 2))
    moves.push({ from: home, to: home + 2 });
  if (s.castle.includes(long) && s.board[home - 4] === rook && !s.board[home - 1] && !s.board[home - 2] && !s.board[home - 3] && safe(home, home - 1, home - 2))
    moves.push({ from: home, to: home - 2 });
  return moves.filter((m) => !inCheck(apply(s, m), s.turn));
}

// Góc hoặc ô vua: rời hay bị ăn ở đó thì mất quyền nhập thành tương ứng.
const LOSES: Record<number, string> = { 60: 'KQ', 63: 'K', 56: 'Q', 4: 'kq', 7: 'k', 0: 'q' };

/** Đi một nước đã biết là hợp lệ, chưa xét kết thúc (dùng cho perft). */
export function advance(s: State, m: Step): State {
  const pawn = s.board[m.from]!.toUpperCase() === 'P';
  const lost = (LOSES[m.from] ?? '') + (LOSES[m.to] ?? '');
  return {
    ...s,
    board: apply(s, m),
    turn: 1 - s.turn,
    castle: [...s.castle].filter((ch) => !lost.includes(ch)).join(''),
    ep: pawn && Math.abs(m.to - m.from) === 16 ? (m.from + m.to) / 2 : -1,
    quiet: pawn || s.board[m.to] ? 0 : s.quiet + 1,
    last: m,
  };
}

const bare = (board: string[]) => {
  const rest = board.filter((p) => p && p.toUpperCase() !== 'K');
  return rest.length === 0 || (rest.length === 1 && 'BN'.includes(rest[0]!.toUpperCase()));
};

export function play(s: State, from: number, to: number, promo?: string): State {
  if (s.over) return s;
  const move = legalMoves(s).find((m) => m.from === from && m.to === to && m.promo === promo);
  if (!move) return s;
  const next = advance(s, move);
  const key = `${next.board.join(',')} ${next.turn} ${next.castle} ${next.ep}`;
  next.seen = next.quiet === 0 ? [key] : [...s.seen, key];
  if (legalMoves(next).length === 0)
    return { ...next, over: true, winner: inCheck(next.board, next.turn) ? s.turn : null };
  if (next.quiet >= 100 || bare(next.board) || next.seen.filter((k) => k === key).length >= 3)
    return { ...next, over: true };
  return next;
}
