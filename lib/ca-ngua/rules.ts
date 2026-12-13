// Luật cờ cá ngựa: hàm thuần, không phụ thuộc React.
//
// Vị trí ngựa (tính theo chính chủ của nó):
//   -1        trong chuồng
//   0..55     trên đường đua; 0 = ô xuất quân, 55 = cửa chuồng
//   101..106  bậc thang 1..6

export const TRACK = 56;
export const YARD = -1;
export const GATE = TRACK - 1;
export const STAIR = 100;

export type Color = 0 | 1 | 2 | 3;

export interface Options {
  dice: 1 | 2; // 2 xí ngầu: một ngựa đi tổng hai viên
  onlySix: boolean; // true: chỉ 6 (1 xí ngầu) hoặc chỉ đôi (2 xí ngầu) mới ra quân và đổ thêm
  jump: boolean; // được nhảy qua ngựa khác trên đường đua
  quick: boolean; // chế độ nhanh: 2 ngựa lên bậc 5, 6 là thắng
  kickStart: boolean; // ra quân được đá ngựa đối phương đang đứng ở ô xuất quân
}

export const DEFAULTS: Options = { dice: 1, onlySix: false, jump: false, quick: false, kickStart: true };

/** Số liệu cả ván cho biên bản, đánh chỉ số theo màu. */
export interface Stats {
  kicks: number[]; // số lần đá người khác
  kicked: number[];
  waits: number[]; // số lượt không đi được
  first: Color | null; // ai đưa ngựa lên thang đầu tiên
  last: { by: Color; victim: Color } | null; // cú đá gần nhất
}

export const noStats = (): Stats => ({ kicks: [0, 0, 0, 0], kicked: [0, 0, 0, 0], waits: [0, 0, 0, 0], first: null, last: null });

export interface State {
  stats?: Stats; // ván lưu từ bản cũ chưa có
  options: Options;
  players: Color[];
  horses: number[][]; // horses[color][0..3]
  turn: number; // chỉ số trong players
  dice: number[] | null; // null = đang chờ đổ
  winner: Color | null;
}

export interface Move {
  horse: number;
  from: number;
  to: number;
  kick: { color: Color; horse: number } | null;
}

export function newGame(count: 2 | 3 | 4, options: Options = DEFAULTS): State {
  const players: Color[] = count === 2 ? [0, 2] : count === 3 ? [0, 1, 2] : [0, 1, 2, 3];
  return {
    options,
    players,
    horses: [0, 1, 2, 3].map(() => [YARD, YARD, YARD, YARD]),
    turn: 0,
    dice: null,
    winner: null,
    stats: noStats(),
  };
}

export const current = (s: State): Color => s.players[s.turn]!;

/** Ô chung trên đường đua (0..55) ứng với vị trí riêng của một màu. */
export const globalCell = (color: Color, pos: number): number => (color * 14 + pos) % TRACK;

function occupant(s: State, cell: number): { color: Color; horse: number } | null {
  for (const color of s.players) {
    const horse = s.horses[color]!.findIndex((p) => p >= 0 && p < TRACK && globalCell(color, p) === cell);
    if (horse >= 0) return { color, horse };
  }
  return null;
}

/** Mặt xúc xắc được ra quân và được đổ thêm lượt. */
export function isBonus(dice: number[], { onlySix }: Options): boolean {
  const [a, b] = dice;
  if (b === undefined) return a === 6 || (!onlySix && a === 1);
  return a === b || (!onlySix && a! + b === 7 && (a === 1 || b === 1));
}

const total = (dice: number[]) => dice.reduce((sum, d) => sum + d, 0);

/** Đích đến của một con ngựa với lần đổ này, hoặc null nếu không đi được. */
function target(s: State, color: Color, pos: number, dice: number[]): Omit<Move, 'horse' | 'from'> | null {
  const mine = s.horses[color]!;

  const die = total(dice);

  // Ra quân: ô xuất quân không có ngựa nhà.
  if (pos === YARD) {
    if (!isBonus(dice, s.options)) return null;
    const hit = occupant(s, globalCell(color, 0));
    if (hit && (hit.color === color || !s.options.kickStart)) return null;
    return { to: 0, kick: hit };
  }

  // Trên thang: đổ đúng số bậc muốn lên, không nhảy qua ngựa khác.
  if (pos > STAIR || pos === GATE) {
    const step = pos === GATE ? 0 : pos - STAIR;
    if (die <= step || die > 6) return null;
    for (let i = step + 1; i <= die; i++) if (mine.includes(STAIR + i)) return null;
    return { to: STAIR + die, kick: null };
  }

  // Trên đường đua: không vượt cửa chuồng, nhảy qua ngựa khác tuỳ cài đặt.
  // 2 xí ngầu: tổng nhỏ nhất là 2 nên không đòi đúng số, dư thì dừng ở cửa chuồng (nếu không ván có thể bí).
  if (pos + die > GATE && dice.length === 1) return null;
  const to = Math.min(pos + die, GATE);
  for (let p = pos + 1; !s.options.jump && p < to; p++) if (occupant(s, globalCell(color, p))) return null;
  const hit = occupant(s, globalCell(color, to));
  if (hit?.color === color) return null;
  return { to, kick: hit };
}

export function legalMoves(s: State): Move[] {
  if (s.dice === null || s.winner !== null) return [];
  const color = current(s);
  const moves: Move[] = [];
  s.horses[color]!.forEach((from, horse) => {
    const t = target(s, color, from, s.dice!);
    // Các ngựa trong chuồng là tương đương: chỉ giữ một nước.
    if (t && !moves.some((m) => m.from === from)) moves.push({ horse, from, ...t });
  });
  return moves;
}

export function roll(s: State, ...dice: number[]): State {
  if (s.dice !== null || s.winner !== null) return s;
  return { ...s, dice };
}

function endTurn(s: State): State {
  const turn = isBonus(s.dice!, s.options) ? s.turn : (s.turn + 1) % s.players.length;
  return { ...s, turn, dice: null };
}

/** Bỏ lượt khi không có nước đi nào. */
export function pass(s: State): State {
  if (s.dice === null || legalMoves(s).length > 0) return s;
  const stats = s.stats ?? noStats();
  const waits = stats.waits.map((n, c) => (c === current(s) ? n + 1 : n));
  return endTurn({ ...s, stats: { ...stats, waits } });
}

export function play(s: State, horse: number): State {
  const move = legalMoves(s).find((m) => m.horse === horse);
  if (!move) return s;
  const color = current(s);
  const horses = s.horses.map((h) => [...h]);
  horses[color]![horse] = move.to;
  if (move.kick) horses[move.kick.color]![move.kick.horse] = YARD;
  let stats = s.stats ?? noStats();
  if (move.kick) {
    const { color: victim } = move.kick;
    stats = {
      ...stats,
      kicks: stats.kicks.map((n, c) => (c === color ? n + 1 : n)),
      kicked: stats.kicked.map((n, c) => (c === victim ? n + 1 : n)),
      last: { by: color, victim },
    };
  }
  if (move.to > STAIR && stats.first === null) stats = { ...stats, first: color };
  const next = { ...s, horses, stats };
  // Thắng khi đủ ngựa đứng ở các bậc trên cùng: 4 ngựa ở bậc 3-6, hoặc 2 ngựa ở bậc 5-6.
  const need = s.options.quick ? 2 : 4;
  if (horses[color]!.filter((p) => p >= STAIR + 7 - need).length >= need) return { ...next, dice: null, winner: color };
  return endTurn(next);
}
