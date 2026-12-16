// Nội gián: giấu phe, lập đội đi phi vụ. Hàm thuần, nước sai luật trả về đúng state cũ.

/** 'an': máy này không được biết. */
export type Role = 'ta' | 'gian' | 'an';
/** Phiếu và lá phi vụ: 1 đồng ý / thành công, 0 phản đối / phá, -1 đã bỏ nhưng bị giấu, null chưa bỏ. */
export type Mark = 1 | 0 | -1 | null;

export interface Mission { team: number[]; fails: number; ok: boolean }
export interface Vote { leader: number; team: number[]; yes: boolean[]; passed: boolean }

export interface State extends Record<string, unknown> {
  turn: number; // đội trưởng
  over: boolean;
  phase: 'xem' | 'chon' | 'bau' | 'lam';
  roles: Role[];
  ready: boolean[];
  team: number[];
  votes: Mark[];
  cards: Mark[];
  history: Mission[];
  rejects: number; // số đội bị bác liên tiếp
  lastVote: Vote | null;
  /** Mọi lần bỏ phiếu đã công bố, để người và máy đọc cách các ghế bỏ phiếu. Ván lưu từ bản cũ chưa có. */
  voteLog?: Vote[];
  winner: 'ta' | 'gian' | null;
}

export const MIN = 5;
export const MAX = 10;
export const MISSIONS = 5;
export const MAX_REJECTS = 5;

// Theo số người 5..10.
const SPIES = [2, 2, 3, 3, 3, 4];
const SIZES = [
  [2, 3, 2, 3, 3],
  [2, 3, 4, 3, 4],
  [2, 3, 3, 4, 4],
  [3, 4, 4, 5, 5],
  [3, 4, 4, 5, 5],
  [3, 4, 4, 5, 5],
];

export const spyCount = (players: number) => SPIES[players - MIN]!;
export const teamSize = (players: number, mission: number) => SIZES[players - MIN]![mission]!;
/** Từ 7 người, phi vụ thứ tư phải có hai lá Phá mới hỏng. */
export const failsNeeded = (players: number, mission: number) => (players >= 7 && mission === 3 ? 2 : 1);
export const wins = (s: State) => s.history.filter((m) => m.ok).length;
export const losses = (s: State) => s.history.length - wins(s);

export function deal(players: number, shuffle: <T>(list: T[]) => T[]): State {
  const roles = shuffle(Array.from({ length: players }, (_, i): Role => (i < spyCount(players) ? 'gian' : 'ta')));
  return {
    turn: shuffle(roles.map((_, i) => i))[0]!,
    over: false,
    phase: 'xem',
    roles,
    ready: roles.map(() => false),
    team: [],
    votes: roles.map(() => null),
    cards: roles.map(() => null),
    history: [],
    rejects: 0,
    lastVote: null,
    voteLog: [],
    winner: null,
  };
}

const set = <T>(list: T[], i: number, value: T) => list.map((v, j) => (j === i ? value : v));
const seated = (s: State, seat: number) => Number.isInteger(seat) && seat >= 0 && seat < s.roles.length;
const next = (s: State) => (s.turn + 1) % s.roles.length;
const end = (s: State, winner: 'ta' | 'gian'): State => ({ ...s, over: true, winner });

/** Đã xem vai; đủ người thì bắt đầu. */
export function ready(s: State, seat: number): State {
  if (s.phase !== 'xem' || !seated(s, seat) || s.ready[seat]) return s;
  const list = set(s.ready, seat, true);
  return { ...s, ready: list, phase: list.every(Boolean) ? 'chon' : 'xem' };
}

/** Đội trưởng thêm hoặc bớt một người. */
export function pick(s: State, who: number): State {
  if (s.over || s.phase !== 'chon' || !seated(s, who)) return s;
  if (s.team.includes(who)) return { ...s, team: s.team.filter((p) => p !== who) };
  if (s.team.length >= teamSize(s.roles.length, s.history.length)) return s;
  return { ...s, team: [...s.team, who].sort((a, b) => a - b) };
}

export function propose(s: State): State {
  if (s.over || s.phase !== 'chon' || s.team.length !== teamSize(s.roles.length, s.history.length)) return s;
  return { ...s, phase: 'bau', lastVote: null };
}

export function vote(s: State, seat: number, yes: boolean): State {
  if (s.over || s.phase !== 'bau' || !seated(s, seat) || s.votes[seat] !== null) return s;
  const votes = set<Mark>(s.votes, seat, yes ? 1 : 0);
  if (votes.includes(null)) return { ...s, votes };
  const passed = votes.filter((v) => v === 1).length * 2 > votes.length;
  const after: State = {
    ...s,
    votes: s.roles.map(() => null),
    lastVote: { leader: s.turn, team: s.team, yes: votes.map((v) => v === 1), passed },
    voteLog: [...(s.voteLog ?? []), { leader: s.turn, team: s.team, yes: votes.map((v) => v === 1), passed }],
  };
  if (passed) return { ...after, phase: 'lam', rejects: 0 };
  const rejected: State = { ...after, phase: 'chon', team: [], rejects: s.rejects + 1, turn: next(s) };
  return rejected.rejects >= MAX_REJECTS ? end(rejected, 'gian') : rejected;
}

/** Người trong đội nộp lá kín. Phe ta chỉ được nộp Thành công. */
export function play(s: State, seat: number, success: boolean): State {
  if (s.over || s.phase !== 'lam' || !s.team.includes(seat) || s.cards[seat] !== null) return s;
  if (!success && s.roles[seat] !== 'gian') return s;
  const cards = set<Mark>(s.cards, seat, success ? 1 : 0);
  if (s.team.some((p) => cards[p] === null)) return { ...s, cards };
  // Chỉ giữ số lá Phá, không giữ ai nộp lá nào.
  const fails = s.team.filter((p) => cards[p] === 0).length;
  const history = [...s.history, { team: s.team, fails, ok: fails < failsNeeded(s.roles.length, s.history.length) }];
  const after: State = { ...s, history, cards: s.roles.map(() => null), team: [], phase: 'chon', turn: next(s) };
  if (wins(after) >= 3) return end(after, 'ta');
  return losses(after) >= 3 ? end(after, 'gian') : after;
}

/** Phần bàn một ghế được thấy. Gián điệp biết nhau; phiếu và lá người khác chỉ thấy là đã nộp. */
export function view(s: State, seat: number | null): State {
  const spy = seat !== null && s.roles[seat] === 'gian';
  const mask = (list: Mark[]) => list.map((v, p): Mark => (p === seat || v === null ? v : -1));
  return {
    ...s,
    roles: s.over || spy ? s.roles : s.roles.map((r, p): Role => (p === seat ? r : 'an')),
    votes: mask(s.votes),
    cards: mask(s.cards),
  };
}
