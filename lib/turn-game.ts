// Bọc hàm luật thuần thành game boardgame.io, dùng cho game mà State giữ luôn lượt.
import type { Game } from 'boardgame.io';
import { INVALID_MOVE, Stage } from 'boardgame.io/core';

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

/** Ai được đi nước nào, ai được thấy gì. Bỏ trống: chỉ ghế đang tới lượt đi, mọi người thấy hết. */
export interface Seats<S> {
  /**
   * Nước ghế nào cũng đi được, cho chính mình. Tham số đầu của action là ghế bấm, lấy từ playerID nên không giả được.
   * Giao diện và máy gọi `moves.<tên>(ghế, ...)`; lớp match đổi sang đúng playerID.
   */
  seated?: string[];
  /** Nút chung giữa bàn (chia bài, xổ số...), ghế nào bấm cũng được. */
  anyone?: string[];
  /** Người phải đi khi không phải người tới lượt, ví dụ người đang bị ép. */
  actor?: (state: S) => number;
  /** Ghế được đi thêm một nước ngoài người đang phải đi, ví dụ đội trưởng gợi ý từ máy riêng. */
  also?: Record<string, (state: S, seat: number) => boolean>;
  /** Nước nhiều người hay bấm cùng lúc: bấm khi máy chưa nhận bàn mới vẫn được tính, luật tự loại nước sai. */
  stale?: string[];
  /** Phần bàn mà một ghế được thấy (null: người xem). Chỉ áp dụng khi mỗi người một máy. */
  view?: (state: S, seat: number | null) => S;
}

/** `view` cho game bàn mở: ai cũng thấy hết. */
export const openView = <S>(state: S) => state;

export type TurnGame<S extends Record<string, unknown>> = Game<S> & { seats?: Seats<S> };

export function turnGame<S extends Base & Record<string, unknown>>(
  name: string,
  setup: (numPlayers: number, random: Random) => S,
  actions: Record<string, Action<S>>,
  seats?: Seats<S>,
): TurnGame<S> {
  const { seated = [], anyone = [], actor, also, stale = [], view } = seats ?? {};
  // Mặc định boardgame.io chỉ nhận nước của người tới lượt, nên có ngoại lệ thì phải mở cho mọi ghế rồi tự kiểm.
  const open = seated.length > 0 || anyone.length > 0 || !!actor || !!also;
  return {
    name,
    seats,
    setup: ({ ctx, random }) => setup(ctx.numPlayers, random as unknown as Random),
    turn: {
      ...(open && { activePlayers: { all: Stage.NULL } }),
      order: {
        first: ({ G }) => G.turn,
        next: ({ ctx }) => (ctx.playOrderPos + 1) % ctx.numPlayers,
      },
    },
    moves: Object.fromEntries(
      Object.entries(actions).map(([key, action]) => {
        const move = ({ G, playerID, random, events }: any, ...args: unknown[]) => {
          const seat = Number(playerID);
          if (seated.includes(key)) args = [seat, ...args];
          else if (!anyone.includes(key) && seat !== (actor?.(G) ?? G.turn) && !also?.[key]?.(G, seat)) return INVALID_MOVE;
          const next = action(G, random, ...args);
          if (next === G) return INVALID_MOVE;
          if (next.turn !== G.turn) events.endTurn({ next: String(next.turn) });
          return next;
        };
        // Có phần bị giấu thì máy khách không đủ dữ liệu để tính trước, để master tính.
        const long = { move, ...(view && { client: false }), ...(stale.includes(key) && { ignoreStaleStateID: true }) };
        return [key, view || stale.includes(key) ? long : move];
      }),
    ),
    ...(view && { playerView: ({ G, playerID }) => view(G, playerID == null ? null : Number(playerID)) }),
    // Không dùng endIf: xì lát còn chia ván mới sau khi kết thúc một ván.
  };
}
