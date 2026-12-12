// Định nghĩa cờ cá ngựa cho boardgame.io. Luật đi quân nằm ở rules.ts.
import type { Ctx, Game } from 'boardgame.io';
import { INVALID_MOVE } from 'boardgame.io/core';
import { legalMoves, newGame, pass, play, roll, type Options, type State } from './rules.ts';

export type G = {
  options: State['options'];
  players: State['players'];
  horses: State['horses'];
  dice: number[] | null;
  lastDice: number[] | null;
  winner: State['winner'];
};

/** Ghép G và ctx thành trạng thái mà rules.ts hiểu. */
export const toState = (g: G, ctx: Pick<Ctx, 'currentPlayer'>): State => ({
  options: g.options,
  players: g.players,
  horses: g.horses,
  dice: g.dice,
  winner: g.winner,
  turn: Number(ctx.currentPlayer),
});

export const CaNgua: Game<G> = {
  name: 'ca-ngua',
  setup: ({ ctx }, setupData?: Options) => {
    const { options, players, horses } = newGame(ctx.numPlayers as 2 | 3 | 4, setupData);
    return { options, players, horses, dice: null, lastDice: null, winner: null };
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
      return { ...G, horses: after.horses, dice: null, winner: after.winner };
    },
    skip: ({ G, ctx, events }) => {
      if (G.dice === null || legalMoves(toState(G, ctx)).length > 0) return INVALID_MOVE;
      if (pass(toState(G, ctx)).turn !== Number(ctx.currentPlayer)) events.endTurn();
      return { ...G, dice: null };
    },
  },
  endIf: ({ G }) => (G.winner === null ? undefined : { winner: G.winner }),
};
