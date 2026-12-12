// Bọc hàm luật thuần thành game boardgame.io, dùng cho game mà State giữ luôn lượt.
import type { Game } from 'boardgame.io';
import { INVALID_MOVE } from 'boardgame.io/core';

export interface Base {
  turn: number; // chỉ số ghế đang đi
  over: boolean;
}
export interface Random {
  D6: (n: number) => number[];
  Shuffle: <T>(deck: T[]) => T[];
}
/** Nước sai luật trả về đúng state cũ. */
export type Action<S> = (state: S, random: Random, ...args: any[]) => S;

export function turnGame<S extends Base & Record<string, unknown>>(
  name: string,
  setup: (numPlayers: number, random: Random) => S,
  actions: Record<string, Action<S>>,
): Game<S> {
  return {
    name,
    setup: ({ ctx, random }) => setup(ctx.numPlayers, random as unknown as Random),
    turn: {
      order: {
        first: ({ G }) => G.turn,
        next: ({ ctx }) => (ctx.playOrderPos + 1) % ctx.numPlayers,
      },
    },
    moves: Object.fromEntries(
      Object.entries(actions).map(([key, action]) => [
        key,
        ({ G, random, events }: any, ...args: unknown[]) => {
          const next = action(G, random, ...args);
          if (next === G) return INVALID_MOVE;
          if (next.turn !== G.turn) events.endTurn({ next: String(next.turn) });
          return next;
        },
      ]),
    ),
    // Không dùng endIf: xì lát còn chia ván mới sau khi kết thúc một ván.
  };
}
