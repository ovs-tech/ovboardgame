import type { BotMove, Brain } from '../bot.ts';
import { complete, SHIPS, SIZE, view, type State } from './rules.ts';

const STEPS = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < SIZE && y < SIZE;

/** Chọn ô bắn: đang có thuyền trúng dở thì bắn quanh nó (ưu tiên kéo dài hàng đã trúng), không thì dò theo ô cờ. */
export function aim(s: State): number {
  const sea = 1 - s.turn;
  const hits = s.hits[sea]!;
  const fleet = s.fleets[sea]!; // phần bàn đã che: chỉ ô trúng mới có số thuyền
  const cell = (x: number, y: number) => (inside(x, y) ? hits[y * SIZE + x] : -1);
  const struck = (k: number) => hits.filter((h, i) => h === 2 && fleet[i] === k).length;
  const open = hits.flatMap((h, at) => (h === 2 && struck(fleet[at]!) < SHIPS[fleet[at]! - 1]! ? [at] : []));
  const pool: number[] = [];
  for (const at of open) {
    const x = at % SIZE;
    const y = Math.floor(at / SIZE);
    for (const [dx, dy] of STEPS) {
      if (cell(x + dx, y + dy) !== 0) continue;
      // Phía bên kia cũng trúng: thuyền nằm theo hướng này, bỏ phiếu nhiều hơn.
      const weight = cell(x - dx, y - dy) === 2 ? 4 : 1;
      for (let i = 0; i < weight; i++) pool.push((y + dy) * SIZE + x + dx);
    }
  }
  const pick = (list: number[]) => list[Math.floor(Math.random() * list.length)]!;
  if (pool.length) return pick(pool);
  const all = hits.flatMap((h, at) => (h === 0 ? [at] : []));
  const parity = all.filter((at) => ((at % SIZE) + Math.floor(at / SIZE)) % 2 === 0);
  return pick(parity.length ? parity : all);
}

/** Máy xếp thuyền ngẫu nhiên rồi bắn. Chỉ nhìn phần bàn ghế của nó được thấy. */
export function bot(state: State, isBot: (seat: number) => boolean): BotMove | null {
  if (state.over) return null;
  if (state.phase === 'xep') {
    const seat = state.ready.findIndex((r, p) => !r && isBot(p));
    if (seat < 0) return null;
    return complete(state.fleets[seat]!) ? ['ready', seat] : ['randomize', seat];
  }
  if (!isBot(state.turn)) return null;
  return ['fire', aim(view(state, state.turn))];
}

export const brain: Brain<State> = bot;
