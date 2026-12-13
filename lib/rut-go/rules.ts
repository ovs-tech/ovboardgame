// Rút gỗ: tháp 18 tầng × 3 thanh. Rút một thanh, đặt lên nóc. Ai làm đổ thì thua.
export type State = {
  layers: boolean[][]; // từ đáy lên, [trái, giữa, phải]
  turn: number;
  players: number;
  wobble: number; // độ lung lay 0..100, đổ khi vượt ngưỡng ẩn
  limit: number;
  over: boolean;
  loser: number | null;
  moves: number;
};

export function newGame(players: number, roll: number): State {
  return {
    layers: Array.from({ length: 18 }, () => [true, true, true]),
    turn: 0, players,
    wobble: 0,
    limit: 70 + roll * 5, // roll 1..6
    over: false, loser: null, moves: 0,
  };
}

/** Tầng cao nhất đã đủ 3 thanh: chỉ được rút ở dưới nó. */
export function highest(s: State): number {
  for (let y = s.layers.length - 1; y >= 0; y--) if (s.layers[y]!.every(Boolean)) return y;
  return 0;
}
export const canPull = (s: State, y: number, x: number) => !s.over && !!s.layers[y]?.[x] && y < highest(s);

/** `rough` 0..1: tay rút giật cỡ nào. */
export function pull(s: State, y: number, x: number, rough: number): State {
  if (!canPull(s, y, x) || !(rough >= 0 && rough <= 1)) return s;
  const layers = s.layers.map((l) => [...l]);
  layers[y]![x] = false;
  const rest = layers[y]!;
  // Còn đúng một thanh bên thì tầng trên đổ ngay; còn một thanh giữa hay mất thanh bên thì lung lay hơn.
  const falls = !rest[1] && !(rest[0] && rest[2]);
  const shape = x === 1 ? 2 : rest.filter(Boolean).length === 1 ? 14 : 7;
  const depth = 1 + (highest(s) - y) / 18; // càng rút gần đáy càng nguy
  const wobble = s.wobble + Math.round(shape * depth + rough * 18);
  const top = layers[layers.length - 1]!;
  if (top.every(Boolean)) layers.push([true, false, false]);
  else top[top.indexOf(false)] = true;
  const over = falls || wobble >= s.limit;
  return {
    ...s, layers, wobble, over,
    loser: over ? s.turn : null,
    turn: over ? s.turn : (s.turn + 1) % s.players,
    moves: s.moves + 1,
  };
}
