// Ai vừa làm gì, suy ra từ bàn trước và sau một nước. Chỉ dùng thứ ai cũng thấy (chồng bài, số lá), nên chạy được với bàn đã che trong phòng.
import { REVERSE, SKIP, valueOf, type State } from './rules.ts';

export type Said =
  | { kind: 'play'; card: number; color: number }
  | { kind: 'draw'; n: number; why: 'turn' | 'penalty' | 'caught' }
  | { kind: 'skip' };

export interface Track {
  state: State;
  said: (Said | null)[]; // việc gần nhất của mỗi ghế, giữ tới lượt sau của ghế đó
  by: Record<number, number>; // lá trong chồng → ghế đã đánh
  draws: { seat: number; n: number; after: boolean }[]; // lá vừa về tay, để diễn; `after`: sau khi lá đánh đã đáp
}

export const track = (state: State): Track => ({ state, said: state.hands.map(() => null), by: {}, draws: [] });

export function advance({ state: prev, said: old, by }: Track, next: State): Track {
  const top = next.pile.at(-1)!;
  const changed = top !== prev.pile.at(-1);
  const n = next.hands.length;
  // Chia ván mới: dọn sạch dấu cũ.
  if ((prev.over && !next.over) || n !== prev.hands.length || (changed && prev.pile.length === 1 && next.pile.length === 1)) return track(next);
  const actor = prev.turn;
  const said = [...old];
  if (next.turn !== actor) said[next.turn] = null;
  if (changed) said[actor] = { kind: 'play', card: top, color: next.color };
  const draws: Track['draws'] = [];
  next.hands.forEach((hand, seat) => {
    const got = hand.length - prev.hands[seat]!.length;
    if (got <= 0) return;
    draws.push({ seat, n: got, after: changed });
    said[seat] = { kind: 'draw', n: got, why: changed ? 'penalty' : seat === actor ? 'turn' : 'caught' };
  });
  const v = valueOf(top);
  if (changed && !next.over && (v === SKIP || (v === REVERSE && n === 2))) said[(actor + next.dir + n) % n] = { kind: 'skip' };
  return { state: next, said, by: changed ? { ...by, [top]: actor } : by, draws };
}
