// Mật danh: hai đội đoán 25 từ theo gợi ý một chữ của đội trưởng.
export type Colour = 0 | 1 | 2 | 3; // 0 đỏ, 1 xanh, 2 dân thường, 3 sát thủ
export type State = {
  words: string[];
  key: (Colour | -1)[]; // -1: máy này không được biết
  shown: boolean[];
  team: number;
  first: number; // đội đi trước, có 9 từ
  clue: { text: string; count: number } | null;
  left: number; // số lần đoán còn lại
  turn: number; // ghế bấm máy, luôn 0 vì cả bàn dùng chung
  winner: number | null;
  over: boolean;
};

type Shuffle = <T>(list: T[]) => T[];

export function deal(shuffle: Shuffle, pool: string[]): State {
  const first = shuffle([0, 1])[0]!;
  const key = shuffle([
    ...Array(9).fill(first), ...Array(8).fill(1 - first), ...Array(7).fill(2), 3,
  ] as Colour[]);
  return {
    words: shuffle(pool).slice(0, 25), key, shown: Array(25).fill(false),
    team: first, first, clue: null, left: 0, turn: 0, winner: null, over: false,
  };
}

// Đếm từ số từ đã lật để máy không biết sơ đồ cũng đếm được.
export const remaining = (s: State, team: number) =>
  (team === s.first ? 9 : 8) - s.key.filter((k, i) => k === team && s.shown[i]).length;

// Khi mỗi người một máy: ghế 0 là bàn chung, ghế 1 và 2 là đội trưởng Đỏ và Xanh.
export const spymaster = (team: number) => team + 1;
export const view = (s: State, seat: number | null): State =>
  s.over || seat === spymaster(0) || seat === spymaster(1) ? s : { ...s, key: s.key.map((k, i) => (s.shown[i] ? k : -1)) };

export function hint(s: State, text: string, count: number): State {
  const word = text.trim();
  if (s.over || s.clue || !word || !Number.isInteger(count) || count < 1 || count > 9) return s;
  // Gợi ý không được là từ đang nằm trên bàn.
  if (s.words.some((w, i) => !s.shown[i] && w.toLowerCase() === word.toLowerCase())) return s;
  return { ...s, clue: { text: word, count }, left: count + 1 };
}

const swap = (s: State): State => ({ ...s, team: 1 - s.team, clue: null, left: 0 });

export function guess(s: State, i: number): State {
  if (s.over || !s.clue || s.shown[i] !== false) return s;
  const shown = s.shown.map((v, j) => v || j === i);
  const next = { ...s, shown, left: s.left - 1 };
  const hit = s.key[i]!;
  if (hit === 3) return { ...next, winner: 1 - s.team, over: true };
  const done = [0, 1].find((t) => !remaining(next, t));
  if (done !== undefined) return { ...next, winner: done, over: true };
  return hit === s.team && next.left > 0 ? next : swap(next);
}

/** Thôi không đoán nữa (phải đoán ít nhất một từ). */
export function stop(s: State): State {
  return s.over || !s.clue || s.left > s.clue.count ? s : swap(s);
}
