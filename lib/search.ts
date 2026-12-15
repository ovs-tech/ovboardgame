// Máy nghĩ: negamax cắt tỉa alpha-beta, đào sâu dần trong một khoảng thời gian, cho các game hai người mở bài.

import { tr } from './i18n';
export interface Searchable<S, M> {
  moves: (s: S) => M[]; // hết ván thì trả mảng rỗng
  apply: (s: S, m: M) => S;
  score: (s: S, side: number) => number; // lợi thế của bên `side`, là bên đang tới lượt ở thế `s`
  stuck?: (s: S, side: number) => number; // điểm khi hết nước, mặc định là score
  noisy?: (s: S, m: M) => number; // > 0 là nước ăn quân: xét trước, và xét tiếp ở đáy cây cho khỏi ăn hớ
}

const TIMEOUT = Symbol(tr('hết giờ'));
const NOISY_DEPTH = 4;

export function search<S, M>(root: S, side: number, game: Searchable<S, M>, { maxDepth = 8, ms = 600 } = {}): M | null {
  const deadline = Date.now() + ms;
  let limited = false; // tầng đầu luôn chạy trọn để chắc có nước đi

  const ordered = (s: S, list: M[]) =>
    game.noisy ? list.map((m) => [game.noisy!(s, m), m] as const).sort((a, b) => b[0] - a[0]).map((x) => x[1]) : list;

  const node = (s: S, me: number, depth: number, extra: number, alpha: number, beta: number): number => {
    if (limited && Date.now() > deadline) throw TIMEOUT;
    let moves: M[];
    if (depth > 0) {
      moves = game.moves(s);
      // Hết nước càng sớm càng nặng.
      if (!moves.length) return (game.stuck ?? game.score)(s, me) * (depth + 1);
    } else {
      const stand = game.score(s, me);
      if (!game.noisy || extra <= 0 || stand >= beta) return stand;
      alpha = Math.max(alpha, stand);
      moves = game.moves(s).filter((m) => game.noisy!(s, m) > 0);
    }
    for (const m of ordered(s, moves)) {
      alpha = Math.max(alpha, -node(game.apply(s, m), 1 - me, depth - 1, depth > 0 ? extra : extra - 1, -beta, -alpha));
      if (alpha >= beta) break;
    }
    return alpha;
  };

  // Xáo trước để các nước ngang điểm không lặp lại mãi.
  let moves = ordered(root, [...game.moves(root)].sort(() => Math.random() - 0.5));
  let best: M | null = moves[0] ?? null;
  if (moves.length < 2) return best;
  try {
    for (let depth = 1; depth <= maxDepth; depth++) {
      let found: M = moves[0]!;
      let top = -Infinity;
      for (const m of moves) {
        const value = -node(game.apply(root, m), 1 - side, depth - 1, NOISY_DEPTH, -Infinity, -top);
        if (value > top) [found, top] = [m, value];
      }
      best = found;
      moves = [found, ...moves.filter((m) => m !== found)];
      limited = true;
      if (Date.now() > deadline) break;
    }
  } catch (e) {
    if (e !== TIMEOUT) throw e;
  }
  return best;
}
