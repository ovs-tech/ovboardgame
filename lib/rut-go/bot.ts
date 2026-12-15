import { turnBrain } from '../bot.ts';
import type { BotMove } from '../bot.ts';
import { canPull, pull, type State } from './rules.ts';

/** Rút thanh ít làm lung lay nhất; máy tay hơi run cho công bằng. */
export function bot(s: State): BotMove {
  const all = s.layers.flatMap((l, y) => l.map((_, x) => [y, x] as const)).filter(([y, x]) => canPull(s, y, x));
  const cost = ([y, x]: readonly [number, number]) => {
    const n = pull({ ...s, limit: 1e9 }, y, x, 0);
    return n.over ? 1e9 : n.wobble;
  };
  const [y, x] = all.sort((a, b) => cost(a) - cost(b))[0]!;
  return ['pull', y, x, 0.3];
}

export const brain = turnBrain(bot);
