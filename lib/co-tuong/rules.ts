// Luật cờ tướng: hàm thuần. Ô = hàng * 9 + cột, hàng 0 là phía đen; chữ hoa là đỏ.
import { parse, sideOf, type Step } from '../grid.ts';

export type State = {
  board: string[];
  turn: number; // 0 đỏ, 1 đen
  quiet: number; // số nửa nước không ăn quân
  seen: string[];
  last: Step | null;
  over: boolean;
  winner: number | null;
};

// K tướng, A sĩ, E tượng, H mã, R xe, C pháo, P tốt.
export const newGame = (): State => ({
  board: parse('rheakaehr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RHEAKAEHR'),
  turn: 0, quiet: 0, seen: [], last: null, over: false, winner: null,
});

const ORTHO = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const;
const at = (r: number, c: number) => (r >= 0 && r < 10 && c >= 0 && c < 9 ? r * 9 + c : -1);
const palace = (r: number, c: number, side: number) => c >= 3 && c <= 5 && (side === 0 ? r >= 7 : r <= 2);
const own = (r: number, side: number) => (side === 0 ? r >= 5 : r <= 4); // chưa qua sông

function reach(board: string[], from: number): number[] {
  const piece = board[from]!;
  const side = sideOf(piece);
  const r = Math.floor(from / 9);
  const c = from % 9;
  const out: number[] = [];
  const add = (to: number) => {
    if (to >= 0 && (!board[to] || sideOf(board[to]!) !== side)) out.push(to);
  };
  const kind = piece.toUpperCase();
  if (kind === 'K' || kind === 'A') {
    for (const [dr, dc] of kind === 'K' ? ORTHO : DIAG)
      if (palace(r + dr, c + dc, side)) add(at(r + dr, c + dc));
  } else if (kind === 'E') {
    for (const [dr, dc] of DIAG) {
      const eye = at(r + dr, c + dc);
      if (eye >= 0 && !board[eye] && own(r + 2 * dr, side)) add(at(r + 2 * dr, c + 2 * dc));
    }
  } else if (kind === 'H') {
    for (const [dr, dc] of ORTHO) {
      const leg = at(r + dr, c + dc);
      if (leg < 0 || board[leg]) continue;
      for (const s of [-1, 1]) add(dr ? at(r + 2 * dr, c + s) : at(r + s, c + 2 * dc));
    }
  } else if (kind === 'P') {
    add(at(r + (side === 0 ? -1 : 1), c));
    if (!own(r, side)) {
      add(at(r, c - 1));
      add(at(r, c + 1));
    }
  } else {
    for (const [dr, dc] of ORTHO) {
      let screen = false;
      for (let i = 1; ; i++) {
        const to = at(r + dr * i, c + dc * i);
        if (to < 0) break;
        if (screen) {
          // Pháo: sau ngòi chỉ được ăn quân đầu tiên gặp phải.
          if (board[to]) { add(to); break; }
        } else if (!board[to]) out.push(to);
        else if (kind === 'C') screen = true;
        else { add(to); break; }
      }
    }
  }
  return out;
}

export function inCheck(board: string[], side: number): boolean {
  const king = board.indexOf(side === 0 ? 'K' : 'k');
  const foe = board.indexOf(side === 0 ? 'k' : 'K');
  // Lộ mặt tướng: cùng cột, không có quân nào ở giữa.
  if (king % 9 === foe % 9) {
    let i = Math.min(king, foe) + 9;
    while (i < Math.max(king, foe) && !board[i]) i += 9;
    if (i === Math.max(king, foe)) return true;
  }
  return board.some((p, i) => p && sideOf(p) !== side && reach(board, i).includes(king));
}

const apply = (board: string[], { from, to }: Step) => {
  const next = [...board];
  next[to] = next[from]!;
  next[from] = '';
  return next;
};

export function legalMoves(s: State): Step[] {
  return s.board.flatMap((piece, from) =>
    piece && sideOf(piece) === s.turn
      ? reach(s.board, from)
          .map((to) => ({ from, to }))
          .filter((m) => !inCheck(apply(s.board, m), s.turn))
      : [],
  );
}

export const advance = (s: State, m: Step): State => ({
  ...s,
  board: apply(s.board, m),
  turn: 1 - s.turn,
  quiet: s.board[m.to] ? 0 : s.quiet + 1,
  last: m,
});

export function play(s: State, from: number, to: number): State {
  if (s.over) return s;
  const move = legalMoves(s).find((m) => m.from === from && m.to === to);
  if (!move) return s;
  const next = advance(s, move);
  const key = `${next.board.join(',')} ${next.turn}`;
  next.seen = next.quiet === 0 ? [key] : [...s.seen, key];
  // Hết nước đi là thua, kể cả khi không bị chiếu.
  if (legalMoves(next).length === 0) return { ...next, over: true, winner: s.turn };
  // ponytail: lặp 3 lần hay 60 nước không ăn quân đều xử hoà, chưa phân xử trường chiếu/trường bắt.
  if (next.quiet >= 120 || next.seen.filter((k) => k === key).length >= 3) return { ...next, over: true };
  return next;
}
