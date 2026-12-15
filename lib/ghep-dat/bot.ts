import { turnBrain } from '../bot.ts';
import type { BotMove } from '../bot.ts';
import { claims, feature, spots, worth, type Kind, type State } from './rules.ts';

/** Ưu tiên ghi điểm ngay, rồi cắm người vào thành hay tu viện đáng tiền. */
export function bot(s: State): BotMove {
  let best: [number, BotMove] = [-Infinity, ['place']];
  for (const { x, y, rot } of spots(s.board, s.tile!)) {
    const board = [...s.board, { x, y, tile: s.tile!, rot }];
    const near = board.filter((p) => Math.abs(p.x - x) <= 1 && Math.abs(p.y - y) <= 1).length;
    for (const claim of [null, ...claims(s, x, y, rot)] as ({ kind: Kind; i: number } | null)[]) {
      let value = near / 10;
      if (claim) {
        const f = feature(board, x, y, claim.kind, claim.i);
        const points = worth(board, f, !f.open);
        value += !f.open ? points + 1 : claim.kind === 'f' ? (s.supply[s.turn]! > 4 ? points / 2 : -1) : s.supply[s.turn]! > 2 ? points / 2 : 0;
      }
      if (value > best[0]) best = [value, ['place', x, y, rot, claim]];
    }
  }
  return best[1];
}

export const brain = turnBrain(bot);
