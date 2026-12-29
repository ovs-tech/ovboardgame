// Ván một máy còn dở: kệ đọc để liệt kê, bỏ ván thì xoá sạch dữ liệu đã lưu.

export interface Unfinished<G> {
  game: G;
  /** Id ván, cũng là lúc bắt đầu (ms). */
  id: number;
  players: number;
  /** Màu đang tới lượt (chỉ cờ cá ngựa). */
  color?: number;
}

const read = (key: string) => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
};

/** Mọi ván còn dở, mỗi game một ván, ván mở gần nhất đứng đầu. */
export function unfinishedMatches<G extends { slug: string }>(games: readonly G[], keyOf: (slug: string) => string) {
  const found: Unfinished<G>[] = [];
  for (const game of games) {
    const key = keyOf(game.slug);
    const match = read(key);
    if (!match) continue;
    // Local master lưu dạng danh sách [matchID, state].
    const state = new Map<string, any>(read(`${key}_state`) ?? []).get(match.id);
    if (state?.ctx?.gameover || state?.G?.over) continue;
    const color: number | undefined = game.slug === 'ca-ngua' && state ? state.G.players[Number(state.ctx.currentPlayer)] : undefined;
    found.push({ game, id: Number(match.id), players: match.numPlayers, color });
  }
  return found.sort((a, b) => b.id - a.id);
}

/** Xoá ván lưu dưới khoá này, kể cả tên ghế của nó. */
export function dropMatch(key: string) {
  for (const part of ['', '_state', '_initial', '_metadata', '_log', '.ten']) localStorage.removeItem(key + part);
}
