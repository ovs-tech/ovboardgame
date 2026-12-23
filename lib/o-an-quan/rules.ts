// Luật ô ăn quan: hàm thuần.
// 12 ô xếp vòng: 0 và 6 là ô quan, 1..5 của người 0, 7..11 của người 1.
export type State = {
  dan: number[];
  quan: boolean[]; // [ô 0 còn quan, ô 6 còn quan]
  score: number[];
  turn: number;
  over: boolean;
  winner: number | null;
  path: number[]; // các ô vừa được rải, để vẽ lại nước đi
  moves: number;
  last?: { from: number; dir: number }; // nước vừa đi, để diễn lại từng viên
};

/** Một nhịp của nước rải: bốc ở ô `at`, thả một viên xuống `at`, hay ăn ô `at`. `hand`: số quân còn trên tay. */
export interface Step {
  kind: 'pick' | 'drop' | 'take';
  at: number;
  hand: number;
  dan: number[];
  quan: boolean[];
  score: number[];
}

export const QUAN_VALUE = 10;
const MAX_MOVES = 200;
const QUAN_NON = 5; // quan dưới 5 dân thì chưa được ăn
export const isQuan = (i: number) => i % 6 === 0;
export const squaresOf = (seat: number) => [1, 2, 3, 4, 5].map((i) => i + seat * 6);
const hasQuan = (s: State, i: number) => isQuan(i) && s.quan[i / 6]!;
const stones = (s: State, i: number) => s.dan[i]! + (hasQuan(s, i) ? 1 : 0);

export function newGame(): State {
  return {
    dan: Array.from({ length: 12 }, (_, i) => (isQuan(i) ? 0 : 5)),
    quan: [true, true],
    score: [0, 0],
    turn: 0,
    over: false,
    winner: null,
    path: [],
    moves: 0,
  };
}

/** Rải từ ô `from` theo chiều `dir` (1 hoặc -1). */
export function sow(state: State, from: number, dir: number, seen?: (step: Step) => void): State {
  if (state.over || !squaresOf(state.turn).includes(from) || !state.dan[from] || (dir !== 1 && dir !== -1)) return state;
  const s: State = { ...state, dan: [...state.dan], quan: [...state.quan], score: [...state.score], path: [], moves: state.moves + 1, last: { from, dir } };
  const note = (kind: Step['kind'], at: number, hand: number) => seen?.({ kind, at, hand, dan: [...s.dan], quan: [...s.quan], score: [...s.score] });
  const next = (i: number) => (i + dir + 12) % 12;
  let at = from;
  let hand = s.dan[from]!;
  s.dan[from] = 0;
  note('pick', from, hand);
  // ponytail: chặn 1000 vòng cho chắc, ván thật không bao giờ tới.
  for (let guard = 0; guard < 1000; guard++) {
    while (hand) {
      at = next(at);
      s.dan[at]!++;
      s.path.push(at);
      hand--;
      note('drop', at, hand);
    }
    const after = next(at);
    if (stones(s, after)) {
      if (isQuan(after)) break; // gặp ô quan có quân thì mất lượt
      hand = s.dan[after]!;
      s.dan[after] = 0;
      at = after;
      note('pick', at, hand);
      continue;
    }
    // Một ô trống rồi tới ô có quân thì ăn; ăn liên tiếp được.
    let empty = after;
    while (!stones(s, empty)) {
      const target = next(empty);
      if (!stones(s, target) || (hasQuan(s, target) && s.dan[target]! < QUAN_NON)) break;
      s.score[s.turn]! += s.dan[target]! + (hasQuan(s, target) ? QUAN_VALUE : 0);
      s.dan[target] = 0;
      if (isQuan(target)) s.quan[target / 6] = false;
      note('take', target, 0);
      empty = next(target);
    }
    break;
  }
  return endTurn(s);
}

function endTurn(s: State): State {
  // Hết quan, tàn dân: ai thu quân bên nấy. Giằng co quá MAX_MOVES lượt cũng tính điểm luôn.
  if (s.moves >= MAX_MOVES || [0, 6].every((i) => !stones(s, i))) {
    for (const seat of [0, 1]) for (const i of squaresOf(seat)) {
      s.score[seat]! += s.dan[i]!;
      s.dan[i] = 0;
    }
    const [a, b] = s.score as [number, number];
    return { ...s, over: true, winner: a === b ? null : a > b ? 0 : 1 };
  }
  s.turn = 1 - s.turn;
  // Hết dân bên mình thì lấy 5 quân đã ăn rải lại (thiếu thì vay, điểm âm).
  if (squaresOf(s.turn).every((i) => !s.dan[i])) {
    s.score[s.turn]! -= 5;
    for (const i of squaresOf(s.turn)) s.dan[i] = 1;
  }
  return s;
}
