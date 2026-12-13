// Mỗi người một máy: máy chủ phòng giữ ván (master chạy trong trình duyệt), máy khác nối vào qua WebRTC.
import type { Game } from 'boardgame.io';
import { INVALID_MOVE } from 'boardgame.io/core';
import type { Random, TurnGame } from './turn-game';

const random: Random = {
  D6: (n) => Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 6)),
  Shuffle: <T>(deck: T[]) => {
    const out = [...deck];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j]!, out[i]!];
    }
    return out;
  },
};

/**
 * Bản game dùng khi nhiều máy. boardgame.io gửi nguyên state lúc khai cuộc (kể cả seed ngẫu nhiên) cho mọi máy,
 * nên khai cuộc chỉ là bàn đã che; ván thật do nước `redeal` chia trên máy chủ phòng, không dùng seed đó.
 * `redeal` cũng dùng để chơi ván mới.
 */
export function netGame<S extends Record<string, unknown>>(game: TurnGame<S>): Game<S> {
  const view = game.seats?.view;
  if (!view) throw new Error(`${game.name}: cần khai báo view để chơi nhiều máy`);
  return {
    ...game,
    setup: (context) => ({ ...view(game.setup!(context), null), waiting: true }),
    moves: {
      ...game.moves,
      redeal: {
        client: false,
        move: ({ G, ctx, playerID, events }: any) => {
          if (playerID !== '0' || !(G.waiting || G.over)) return INVALID_MOVE;
          const next = game.setup!({ ctx, random } as any) as S & { turn: number };
          if (next.turn !== G.turn) events.endTurn({ next: String(next.turn) });
          return next;
        },
      },
    },
  };
}

/**
 * Giao diện gọi `moves.<tên>(ghế, ...)` cho nước seated như khi chơi một máy.
 * Trong phòng, ghế đã là playerID của máy nên bỏ tham số đó đi.
 */
export function roomMoves(
  client: { moves: Record<string, (...args: any[]) => void> },
  seated: string[] = [],
): Record<string, (...args: unknown[]) => void> {
  return Object.fromEntries(Object.keys(client.moves).map((name) => [name, (...args: unknown[]) => {
    client.moves[name]!(...(seated.includes(name) ? args.slice(1) : args));
  }]));
}
