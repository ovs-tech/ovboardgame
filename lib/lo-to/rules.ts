// Lô tô: máy xổ số 1..90, mỗi người một tờ 3 hàng 9 cột, mỗi hàng 5 số. Đủ một hàng thì hô "Kinh".
export type State = {
  tickets: number[][]; // 27 ô mỗi tờ, 0 là ô trống
  marks: number[][]; // số đã đánh dấu
  bag: number[]; // số chưa xổ
  called: number[];
  turn: number; // lô tô không có lượt, luôn 0
  over: boolean;
  winner: number | null;
  fouls: number[]; // hô nhầm
};

type Shuffle = <T>(list: T[]) => T[];

/** Cột c giữ hàng chục c (cột cuối gồm cả 90). */
function ticket(shuffle: Shuffle): number[] {
  const cols = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const rows = [0, 1, 2].map(() => shuffle(cols).slice(0, 5));
  const out: number[] = Array(27).fill(0);
  for (const c of cols) {
    const pool = Array.from({ length: c === 8 ? 11 : c === 0 ? 9 : 10 }, (_, i) => (c === 0 ? 1 : c * 10) + i);
    const use = rows.flatMap((r, y) => (r.includes(c) ? [y] : []));
    const nums = shuffle(pool).slice(0, use.length).sort((a, b) => a - b);
    use.forEach((y, i) => { out[y * 9 + c] = nums[i]!; });
  }
  return out;
}

export function deal(count: number, shuffle: Shuffle): State {
  return {
    tickets: Array.from({ length: count }, () => ticket(shuffle)),
    marks: Array.from({ length: count }, () => []),
    bag: shuffle(Array.from({ length: 90 }, (_, i) => i + 1)),
    called: [],
    turn: 0,
    over: false,
    winner: null,
    fouls: Array(count).fill(0),
  };
}

export const rows = (t: number[]) => [0, 1, 2].map((y) => t.slice(y * 9, y * 9 + 9).filter(Boolean));
export const hasKinh = (s: State, seat: number) => rows(s.tickets[seat]!).some((r) => r.every((n) => s.called.includes(n)));

export function call(s: State): State {
  if (s.over || !s.bag.length) return s;
  return { ...s, bag: s.bag.slice(1), called: [...s.called, s.bag[0]!] };
}

/** Chỉ đánh được số đã xổ và có trên tờ mình. */
export function mark(s: State, seat: number, n: number): State {
  if (s.over || !n || !s.called.includes(n) || !s.tickets[seat]?.includes(n) || s.marks[seat]!.includes(n)) return s;
  return { ...s, marks: s.marks.map((m, p) => (p === seat ? [...m, n] : m)) };
}

export function kinh(s: State, seat: number): State {
  if (s.over || !s.tickets[seat]) return s;
  const won = rows(s.tickets[seat]!).some((r) => r.every((n) => s.marks[seat]!.includes(n)));
  if (won) return { ...s, over: true, winner: seat };
  return { ...s, fouls: s.fouls.map((f, p) => (p === seat ? f + 1 : f)) };
}
