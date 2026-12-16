// Mỗi người một máy: máy chủ phòng giữ ván (master chạy trong trình duyệt), máy khác nối vào qua WebRTC.
import type { Game } from 'boardgame.io';
import { INVALID_MOVE, Stage } from 'boardgame.io/core';
import type { Random, Seats, TurnGame } from './turn-game';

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
export function netGame<S extends Record<string, unknown>>(game: TurnGame<S>, setupData?: unknown, onTruth?: (state: S) => void): Game<S> {
  const view = game.seats?.view;
  if (!view) throw new Error(`${game.name}: cần khai báo view để chơi nhiều máy`);
  return {
    ...game,
    // Máy chủ phòng có máy chơi thay: master gọi hàm này mỗi lần gửi bàn cho ghế 0, lúc đó nó cầm bàn thật.
    ...(onTruth && {
      playerView: (context: any) => {
        if (context.playerID === '0') onTruth(context.G);
        return game.playerView ? game.playerView(context) : context.G;
      },
    }),
    setup: (context) => ({ ...view(game.setup!(context, setupData), null), waiting: true }),
    // Máy chủ phòng phải chia được bài cả khi không tới lượt mình; turnGame vẫn tự kiểm người đi từng nước.
    turn: { ...game.turn, activePlayers: { all: Stage.NULL } },
    moves: {
      // Chia bài ván sau cũng không được dùng seed mà máy khách đã nhận.
      ...Object.fromEntries(Object.entries(game.moves!).map(([name, spec]: [string, any]) => {
        const run = typeof spec === 'function' ? spec : spec.move;
        const move = (context: any, ...args: unknown[]) => run({ ...context, random }, ...args);
        return [name, typeof spec === 'function' ? move : { ...spec, move }];
      })),
      redeal: {
        client: false,
        move: ({ G, ctx, playerID, events }: any) => {
          if (playerID !== '0' || !(G.waiting || G.over)) return INVALID_MOVE;
          const next = game.setup!({ ctx, random } as any, setupData) as S & { turn?: number };
          // State không giữ `turn` (cá ngựa) thì ván mới bắt đầu từ ghế 0.
          const turn = next.turn ?? 0;
          if (turn !== Number(ctx.currentPlayer)) events.endTurn({ next: String(turn) });
          return next;
        },
      },
    },
  };
}

/**
 * Gói gửi sang máy khách phải là dữ liệu thuần. Sau một nước bị từ chối, boardgame.io để lại cả hàm của plugin
 * trong state; PeerJS không đóng gói được hàm nên từ đó mọi máy khách đứng hình.
 */
export const wire = <T,>(data: T): T => JSON.parse(JSON.stringify(data)) as T;

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Bàn mà máy chủ phòng thấy khi có máy chơi thay: phần ghế của máy chủ thấy, cộng phần các ghế máy thấy.
 * Ghế người khác vẫn bị che. Mỗi nhánh lấy bản thật nếu một trong các bản xem đã thấy trọn nhánh đó.
 */
export function mergeViews<S>(truth: S, views: S[]): S {
  const walk = (t: unknown, vs: unknown[]): unknown => {
    if (vs.some((v) => same(v, t))) return t;
    const first = vs[0];
    if (Array.isArray(t) && Array.isArray(first)) {
      return first.map((_, i) => walk(t[i], vs.map((v) => (Array.isArray(v) ? v[i] : undefined))));
    }
    if (t && first && typeof t === 'object' && typeof first === 'object' && !Array.isArray(first)) {
      return Object.fromEntries(Object.keys(first).map((key) => [
        key,
        walk((t as Record<string, unknown>)[key], vs.map((v) => (v && typeof v === 'object' ? (v as Record<string, unknown>)[key] : undefined))),
      ]));
    }
    return first;
  };
  return walk(truth, views) as S;
}

/**
 * Giao diện gọi `moves.<tên>(ghế, ...)` cho nước seated như khi chơi một máy.
 * Trong phòng, ghế đã là playerID của máy nên bỏ tham số đó đi.
 * Nước máy này không được đi (chưa tới lượt, đi hộ ghế khác) thì không gửi: giao diện có hẹn giờ tự đi cũng vô hại.
 */
export function roomMoves(
  client: {
    moves: Record<string, (...args: any[]) => void>;
    playerID: string | null;
    getState: () => { G: any; ctx: { currentPlayer: string } } | null;
  },
  seats: Seats<any> = {},
  /** Máy chủ phòng: ghế nào là máy chơi thay, và cách đi thay ghế đó bằng chính kết nối của mình. */
  bots?: { is: (seat: number) => boolean; play: (seat: number, name: string, args: unknown[]) => void },
): Record<string, (...args: unknown[]) => void> {
  const { seated = [], anyone = [], actor, also } = seats;
  return Object.fromEntries(Object.keys(client.moves).map((name) => [name, (...args: unknown[]) => {
    const state = client.getState();
    if (!state) return;
    const me = Number(client.playerID);
    let by = me;
    if (seated.includes(name)) {
      by = Number(args[0]);
      if (by !== me && !(bots?.is(by) && me === 0)) return;
      args = args.slice(1);
    } else if (name === 'redeal') {
      if (me !== 0) return;
    } else if (!anyone.includes(name)) {
      const turn = actor?.(state.G) ?? Number(state.ctx.currentPlayer);
      if (me === 0 && turn !== me && bots?.is(turn)) by = turn;
      else if (me !== turn && !also?.[name]?.(state.G, me)) return;
    }
    // Qua mạng `undefined` thành `null`, luật so sẽ sai; bỏ hẳn các tham số trống ở cuối.
    while (args.length && args.at(-1) === undefined) args = args.slice(0, -1);
    if (by === me) return client.moves[name]!(...args);
    bots!.play(by, name, args);
  }]));
}
