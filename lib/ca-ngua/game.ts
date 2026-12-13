// Định nghĩa cờ cá ngựa cho boardgame.io. Luật đi quân nằm ở rules.ts.
import type { Ctx, Game } from 'boardgame.io';
import { INVALID_MOVE } from 'boardgame.io/core';
import { openView, type TurnGame } from '../turn-game.ts';
import { legalMoves, newGame, pass, play, roll, type Options, type State, type Stats } from './rules.ts';

export type G = {
  options: State['options'];
  players: State['players'];
  horses: State['horses'];
  dice: number[] | null;
  lastDice: number[] | null;
  winner: State['winner'];
  stats?: Stats;
  solo?: boolean; // một người chơi với máy thì được đi lại
  over?: boolean; // chỉ bản nhiều máy dùng, để biết được chơi ván mới
  undo?: { horses: number[][]; dice: number[]; turn: number; stats?: Stats } | null;
};

/** Ghép G và ctx thành trạng thái mà rules.ts hiểu. */
export const toState = (g: G, ctx: Pick<Ctx, 'currentPlayer'>): State => ({
  options: g.options,
  players: g.players,
  horses: g.horses,
  dice: g.dice,
  winner: g.winner,
  stats: g.stats,
  turn: Number(ctx.currentPlayer),
});

export const CaNgua: Game<G> = {
  name: 'ca-ngua',
  setup: ({ ctx }, setupData?: Options & { bots?: number }) => {
    const { options, players, horses, stats } = newGame(ctx.numPlayers as 2 | 3 | 4, setupData);
    const solo = setupData?.bots === ctx.numPlayers - 1;
    return { options, players, horses, stats, dice: null, lastDice: null, winner: null, solo, undo: null };
  },
  moves: {
    rollDie: ({ G, ctx, random }) => {
      if (G.dice !== null) return INVALID_MOVE;
      const dice = random.D6(G.options.dice);
      return { ...G, dice: roll(toState(G, ctx), ...dice).dice, lastDice: dice };
    },
    moveHorse: ({ G, ctx, events }, horse: number) => {
      const before = toState(G, ctx);
      const after = play(before, horse);
      if (after === before) return INVALID_MOVE;
      // Đổ được lượt thưởng thì giữ lượt.
      if (after.turn !== before.turn) events.endTurn();
      // Chơi một mình thì người thật luôn ngồi ghế 0.
      const undo = G.solo && before.turn === 0 ? { horses: G.horses, dice: G.dice!, turn: before.turn, stats: G.stats } : G.undo;
      return { ...G, horses: after.horses, stats: after.stats, dice: null, winner: after.winner, undo };
    },
    /** Đi lại nước vừa rồi: trả bàn và xúc xắc về trước khi người chơi đi. */
    undo: ({ G, ctx, events }) => {
      if (!G.undo) return INVALID_MOVE;
      const { horses, dice, turn, stats } = G.undo;
      if (turn !== Number(ctx.currentPlayer)) events.endTurn({ next: String(turn) });
      return { ...G, horses, stats, dice, lastDice: dice, undo: null };
    },
    skip: ({ G, ctx, events }) => {
      if (G.dice === null || legalMoves(toState(G, ctx)).length > 0) return INVALID_MOVE;
      const after = pass(toState(G, ctx));
      if (after.turn !== Number(ctx.currentPlayer)) events.endTurn();
      return { ...G, stats: after.stats, dice: null };
    },
  },
  endIf: ({ G }) => (G.winner === null ? undefined : { winner: G.winner }),
};

/**
 * Bản chơi nhiều máy. Phòng cho mọi ghế gửi nước nên mỗi nước tự kiểm đúng người tới lượt;
 * không dùng endIf vì ván đã kết thúc thì boardgame.io không nhận nước chơi ván mới.
 */
export const CaNguaRoom: TurnGame<G> = {
  ...CaNgua,
  endIf: undefined,
  seats: { view: openView },
  moves: Object.fromEntries(Object.entries(CaNgua.moves!).map(([name, run]: [string, any]) => [name, {
    client: false,
    move: (context: any, ...args: unknown[]) => {
      if (context.G.winner !== null || context.playerID !== context.ctx.currentPlayer) return INVALID_MOVE;
      const next = run(context, ...args);
      return next === INVALID_MOVE ? next : { ...next, over: next.winner !== null };
    },
  }])),
};
