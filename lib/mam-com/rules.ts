// Mâm cơm nhà: chọn một món, chuyền phần còn lại. Ba bữa, mâm đủ món mới ngon.
import { tr } from '../i18n';
import { who } from '../names';
import { hide } from '../cards.ts';
export const DISHES = [
  { name: tr('Cơm'), icon: '🍚', color: '#fff', n: 22 },
  { name: tr('Canh'), icon: '🍲', color: '#bfe6c6', n: 18 },
  { name: tr('Món mặn'), icon: '🍖', color: '#f5c1a8', n: 22 },
  { name: tr('Rau'), icon: '🥬', color: '#d5ecb0', n: 18 },
  { name: tr('Nước mắm'), icon: '🍶', color: '#f3d36b', n: 10 },
  { name: tr('Chè'), icon: '🍧', color: '#e8cdf0', n: 12 },
];
export const COM = 0, CANH = 1, MAN = 2, RAU = 3, MAM = 4, CHE = 5;
export const ROUNDS = 3;

export type State = {
  hands: number[][];
  bag: number[];
  trays: number[][]; // món đã bày trong bữa này
  picks: (number | null)[];
  scores: number[];
  sweets: number[]; // chè để dành tới cuối
  round: number;
  turn: number;
  log: string;
  winners: number[];
  over: boolean;
};

type Shuffle = <T>(list: T[]) => T[];
const size = (count: number) => 11 - count; // 2 người 9 lá, 5 người 6 lá

function serve(s: State): State {
  const n = size(s.scores.length);
  return {
    ...s,
    hands: s.scores.map((_, p) => s.bag.slice(p * n, (p + 1) * n)),
    bag: s.bag.slice(s.scores.length * n),
    trays: s.scores.map(() => []),
  };
}

export function deal(count: number, shuffle: Shuffle): State {
  const bag = shuffle(DISHES.flatMap((d, i) => Array<number>(d.n).fill(i)));
  return serve({
    hands: [], bag, trays: [], picks: Array(count).fill(null), scores: Array(count).fill(0),
    sweets: Array(count).fill(0), round: 1, turn: 0, log: '', winners: [], over: false,
  });
}

/** Điểm một mâm: mỗi mâm đủ 4 món 10 điểm, cặp cơm - mặn lẻ 3, món lẻ khác 1; mắm thêm 2 cho mỗi mâm đủ hoặc cặp. */
export function trayScore(tray: number[]): number {
  const count = DISHES.map((_, i) => tray.filter((d) => d === i).length);
  const full = Math.min(count[COM]!, count[CANH]!, count[MAN]!, count[RAU]!);
  const pairs = Math.min(count[COM]! - full, count[MAN]! - full);
  const loose = count[CANH]! + count[MAN]! + count[RAU]! - 3 * full - pairs;
  return full * 10 + pairs * 3 + loose + 2 * Math.min(count[MAM]!, full + pairs);
}

export function pick(s: State, dish: number): State {
  if (s.over || !s.hands[s.turn]!.includes(dish)) return s;
  const picks = s.picks.map((x, p) => (p === s.turn ? dish : x));
  const waiting = picks.indexOf(null);
  if (waiting >= 0) return { ...s, picks, turn: waiting };

  const trays = s.trays.map((t, p) => [...t, picks[p]!]);
  const rest = s.hands.map((h, p) => {
    const out = [...h];
    out.splice(out.indexOf(picks[p]!), 1);
    return out;
  });
  const n = rest.length;
  const next: State = { ...s, trays, picks: picks.map(() => null), turn: 0 };
  if (rest[0]!.length) return { ...next, hands: rest.map((_, p) => rest[(p + n - 1) % n]!), log: '' };

  const gained = trays.map(trayScore);
  const sweets = s.sweets.map((x, p) => x + trays[p]!.filter((d) => d === CHE).length);
  const scores = s.scores.map((x, p) => x + gained[p]!);
  const log = tr('Bữa {0}: {1}', s.round, gained.map((g, p) => `${who(p)} +${g}`).join(', '));
  if (s.round < ROUNDS) return serve({ ...next, scores, sweets, log, round: s.round + 1 });

  // Tráng miệng: nhiều chè nhất +6, ít nhất -6 (từ 3 người).
  const most = Math.max(...sweets);
  const least = Math.min(...sweets);
  const final = scores.map((x, p) => x + (most === least ? 0 : sweets[p] === most ? 6 : sweets[p] === least && n > 2 ? -6 : 0));
  const best = Math.max(...final);
  return { ...next, hands: rest, scores: final, sweets, log, over: true, winners: final.flatMap((v, p) => (v === best ? [p] : [])) };
}

/** Bài trên tay, túi và món đang chọn của người khác bị che. */
export const view = (s: State, seat: number | null): State =>
  s.over ? s : {
    ...s, bag: hide(s.bag),
    hands: s.hands.map((h, p) => (p === seat ? h : hide(h))),
    picks: s.picks.map((d, p) => (p === seat || d === null ? d : -1)),
  };
