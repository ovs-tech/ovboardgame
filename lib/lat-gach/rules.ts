// Lát gạch: lấy gạch cùng màu từ đĩa, xếp vào hàng chờ rồi lát lên tường.
export type Board = {
  lines: { color: number; n: number }[]; // hàng chờ i chứa được i+1 viên; color -1 là trống
  wall: boolean[][];
  floor: number[]; // viên rơi; FIRST là viên đánh dấu đi trước
  score: number;
};
export type State = {
  factories: number[][];
  center: number[];
  bag: number[];
  lid: number[]; // gạch đã dùng, đổ lại vào túi khi hết
  boards: Board[];
  turn: number;
  round: number;
  winners: number[];
  over: boolean;
};

export const COLORS = ['#3d7ec9', '#f0b429', '#d64545', '#2a2a35', '#59c3c3'];
export const FIRST = 5;
const PENALTY = [1, 1, 2, 2, 2, 3, 3];
/** Cột của màu `color` trên hàng `row` của tường. */
export const colOf = (row: number, color: number) => (color + row) % 5;

type Shuffle = <T>(list: T[]) => T[];

function fill(s: State, shuffle: Shuffle): State {
  let { bag, lid } = s;
  const factories = Array.from({ length: s.boards.length * 2 + 1 }, () => {
    const out: number[] = [];
    while (out.length < 4) {
      if (!bag.length) {
        if (!lid.length) break;
        bag = shuffle(lid);
        lid = [];
      }
      out.push(bag[0]!);
      bag = bag.slice(1);
    }
    return out;
  });
  return { ...s, factories, center: [FIRST], bag, lid, round: s.round + 1 };
}

export function deal(count: number, shuffle: Shuffle): State {
  const boards = Array.from({ length: count }, (): Board => ({
    lines: Array.from({ length: 5 }, () => ({ color: -1, n: 0 })),
    wall: Array.from({ length: 5 }, () => Array(5).fill(false)),
    floor: [], score: 0,
  }));
  const bag = shuffle(Array.from({ length: 100 }, (_, i) => i % 5));
  return fill({ factories: [], center: [], bag, lid: [], boards, turn: 0, round: 0, winners: [], over: false }, shuffle);
}

export const fits = (b: Board, row: number, color: number) => {
  const line = b.lines[row];
  return !!line && line.n <= row && (line.color === color || line.color === -1) && !b.wall[row]![colOf(row, color)];
};

/** Lấy mọi viên `color` ở đĩa `from` (-1 là giữa bàn), đặt vào hàng `row` (-1 là bỏ xuống sàn). */
export function take(s: State, shuffle: Shuffle, from: number, color: number, row: number): State {
  const source = from === -1 ? s.center : s.factories[from];
  if (s.over || !source || color === FIRST || !source.includes(color)) return s;
  const b = s.boards[s.turn]!;
  if (row !== -1 && !fits(b, row, color)) return s;
  const got = source.filter((t) => t === color).length;
  const rest = source.filter((t) => t !== color);
  let center = from === -1 ? rest : [...s.center, ...rest];
  const factories = s.factories.map((f, i) => (i === from ? [] : f));
  const floor = [...b.floor];
  if (from === -1 && center.includes(FIRST)) {
    center = center.filter((t) => t !== FIRST);
    floor.push(FIRST);
  }
  const lines = b.lines.map((l) => ({ ...l }));
  let spill = got;
  if (row >= 0) {
    const put = Math.min(got, row + 1 - lines[row]!.n);
    lines[row] = { color, n: lines[row]!.n + put };
    spill = got - put;
  }
  const lid = [...s.lid];
  for (let i = 0; i < spill; i++) (floor.length < 7 ? floor : lid).push(color);
  const next: State = { ...s, factories, center, lid, boards: s.boards.map((x, p) => (p === s.turn ? { ...b, lines, floor } : x)) };
  if (center.some((t) => t !== FIRST) || factories.some((f) => f.length)) return { ...next, turn: (s.turn + 1) % s.boards.length };
  return tile(next, shuffle);
}

/** Điểm của viên vừa lát: độ dài dãy ngang và dọc liền kề. */
function points(wall: boolean[][], row: number, col: number): number {
  const run = (dr: number, dc: number) => {
    let n = 0;
    for (let r = row + dr, c = col + dc; wall[r]?.[c]; r += dr, c += dc) n++;
    return n;
  };
  const h = run(0, 1) + run(0, -1);
  const v = run(1, 0) + run(-1, 0);
  return h && v ? h + v + 2 : h + v + 1;
}

/** Cuối vòng: lát tường, trừ điểm sàn, chia đĩa mới hoặc kết thúc. */
function tile(s: State, shuffle: Shuffle): State {
  const lid = [...s.lid];
  let starter = s.turn;
  const boards = s.boards.map((b, p) => {
    const wall = b.wall.map((r) => [...r]);
    let score = b.score;
    const lines = b.lines.map((l, row) => {
      if (l.n <= row) return l;
      const col = colOf(row, l.color);
      wall[row]![col] = true;
      score += points(wall, row, col);
      for (let i = 0; i < row; i++) lid.push(l.color);
      return { color: -1, n: 0 };
    });
    score = Math.max(0, score - PENALTY.slice(0, b.floor.length).reduce((a, x) => a + x, 0));
    if (b.floor.includes(FIRST)) starter = p;
    lid.push(...b.floor.filter((t) => t !== FIRST));
    return { lines, wall, floor: [], score };
  });
  const next = { ...s, boards, lid, turn: starter };
  if (!boards.some((b) => b.wall.some((r) => r.every(Boolean)))) return fill(next, shuffle);
  // Thưởng cuối ván: hàng +2, cột +7, đủ 5 viên một màu +10.
  const five = [0, 1, 2, 3, 4];
  const final = boards.map((b) => ({
    ...b,
    score: b.score
      + 2 * five.filter((r) => b.wall[r]!.every(Boolean)).length
      + 7 * five.filter((c) => b.wall.every((r) => r[c])).length
      + 10 * five.filter((color) => five.every((r) => b.wall[r]![colOf(r, color)])).length,
  }));
  const rank = final.map((b) => b.score * 10 + b.wall.filter((r) => r.every(Boolean)).length);
  const best = Math.max(...rank);
  return { ...next, boards: final, factories: [], center: [], winners: rank.flatMap((v, p) => (v === best ? [p] : [])), over: true };
}
