import { openView, turnGame } from '../turn-game.ts';
import * as r from './rules.ts';

// Bàn mở: ai cũng thấy hết. Bên giữ trả lời trận đánh khi không phải lượt mình nên cần `actor`.
export const LapBan = turnGame<r.State>('lap-ban', (n, random) => r.deal(n, random.Shuffle), {
  pick: (s, _, col: number) => r.pick(s, col),
  go: (s, _, unit: number, hex: number) => r.go(s, unit, hex),
  fight: (s, _, pow: number, card: number) => r.fight(s, pow, card),
  defend: (s, _, pow: number, card: number) => r.defend(s, pow, card),
  gom: (s) => r.gom(s),
  forge: (s) => r.forge(s),
  upgrade: (s, _, col: number) => r.upgrade(s, col),
  low: (s, _, arg?: number) => r.low(s, arg),
  end: (s) => r.end(s),
}, { actor: r.actor, view: openView });
