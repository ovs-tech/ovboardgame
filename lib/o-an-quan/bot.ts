import { turnBrain } from '../bot.ts';
import type { BotMove } from '../bot.ts';
import { search } from '../search.ts';
import { sow, squaresOf, type State } from './rules.ts';

type Sow = readonly [number, number];

/** Nhìn trước nhiều nước (alpha-beta), tính chênh lệch quân đã ăn. */
export function bot(s: State): BotMove {
  const best = search<State, Sow>(s, s.turn, {
    moves: (x) => (x.over ? [] : squaresOf(x.turn).filter((i) => x.dan[i]).flatMap((i) => [[i, 1], [i, -1]] as Sow[])),
    apply: (x, [i, d]) => sow(x, i, d),
    score: (x, side) => (x.score[side]! - x.score[1 - side]!) * (x.over ? 100 : 1),
  }, { maxDepth: 10, ms: 500 });
  return ['move', ...best!];
}

export const brain = turnBrain(bot);
