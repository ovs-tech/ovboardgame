import type { Brain } from '../bot.ts';
import { current, legalMoves, play, STAIR, YARD, type Color, type Move, type State } from './rules.ts';

// Ưu tiên lên thang, đá ngựa, ra quân, rồi đẩy con đi xa nhất.
const value = (m: Move) => (m.to > STAIR ? 300 : 0) + (m.kick ? 200 : 0) + (m.from === YARD ? 100 : 0) + m.to % STAIR;

/** Mỗi mặt xúc xắc có thể ra, để tính xác suất bị đá. */
const rolls = (dice: 1 | 2): number[][] => {
  const faces = [1, 2, 3, 4, 5, 6];
  return dice === 1 ? faces.map((a) => [a]) : faces.flatMap((a) => faces.map((b) => [a, b]));
};

/** Cái giá phải lo sau nước đi: ngựa đã đi càng xa mà càng dễ bị đá thì càng nặng. */
function danger(s: State, me: Color): number {
  const all = rolls(s.options.dice);
  let total = 0;
  s.players.forEach((color, turn) => {
    if (color === me) return;
    const hits = [0, 0, 0, 0];
    for (const dice of all) {
      const kicked = new Set(legalMoves({ ...s, turn, dice }).flatMap((m) => (m.kick?.color === me ? [m.kick.horse] : [])));
      for (const horse of kicked) hits[horse]!++;
    }
    hits.forEach((n, horse) => { total += (n / all.length) * (60 + s.horses[me]![horse]! * 3); });
  });
  return total;
}

export function bot(s: State): number | null {
  const me = current(s);
  if (me === undefined) return null;
  const rate = (m: Move) => {
    const next = play(s, m.horse);
    return next.winner === me ? 1e9 : value(m) - danger(next, me);
  };
  return legalMoves(s).map((m) => [rate(m), m.horse] as const).sort((a, b) => b[0] - a[0])[0]?.[1] ?? null;
}

/** Ghế máy đổ xúc xắc rồi chọn ngựa; hết nước đi thì để phần bỏ lượt của giao diện lo. */
export const brain: Brain<State> = (s, isBot) => {
  if (s.winner !== null || !isBot(s.turn)) return null;
  if (s.dice === null) return ['rollDie'];
  const horse = bot(s);
  return horse === null ? null : ['moveHorse', horse];
};
