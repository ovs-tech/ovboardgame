// Bắn thuyền: mỗi người giấu một đội thuyền trên biển 10×10, rồi lần lượt bắn vào biển của nhau.
import { tr } from '../i18n';
export const SIZE = 10;
/** Độ dài từng thuyền; thuyền thứ k nằm trên biển với số k + 1. */
export const SHIPS = [5, 4, 3, 3, 2];
export const NAMES = [tr('Thuyền lớn'), tr('Thuyền chiến'), tr('Thuyền buồm'), tr('Thuyền rồng'), tr('Thuyền nhỏ')];
export const CELLS = SHIPS.reduce((a, b) => a + b, 0);

export type State = {
  phase: 'xep' | 'ban'; // xếp thuyền, rồi bắn
  fleets: number[][]; // fleets[ghế][ô] = số thuyền (1..5), 0 là nước
  hits: number[][]; // hits[ghế][ô] = các phát đã bắn vào biển của ghế đó: 0 chưa, 1 trượt, 2 trúng
  ready: boolean[];
  last: { sea: number; at: number } | null; // phát bắn gần nhất
  turn: number;
  winner: number | null;
  over: boolean;
};

type Shuffle = <T>(list: T[]) => T[];

export const newGame = (): State => ({
  phase: 'xep',
  fleets: [Array(SIZE * SIZE).fill(0), Array(SIZE * SIZE).fill(0)],
  hits: [Array(SIZE * SIZE).fill(0), Array(SIZE * SIZE).fill(0)],
  ready: [false, false], last: null, turn: 0, winner: null, over: false,
});

/** Các ô thuyền `ship` (0..4) nếu đặt đầu thuyền ở `at`; null nếu ra ngoài biển. */
export function cellsOf(ship: number, at: number, vertical: boolean): number[] | null {
  const len = SHIPS[ship];
  const x = at % SIZE;
  const y = Math.floor(at / SIZE);
  if (len === undefined || !Number.isInteger(at) || at < 0 || at >= SIZE * SIZE) return null;
  if (vertical ? y + len > SIZE : x + len > SIZE) return null;
  return Array.from({ length: len }, (_, i) => (vertical ? (y + i) * SIZE + x : y * SIZE + x + i));
}

const without = (fleet: number[], ship: number) => fleet.map((c) => (c === ship + 1 ? 0 : c));
export const placed = (fleet: number[]) => SHIPS.map((_, k) => fleet.includes(k + 1));
export const complete = (fleet: number[]) => placed(fleet).every(Boolean);

const mine = (s: State, seat: number) => s.phase === 'xep' && !s.over && (seat === 0 || seat === 1) && !s.ready[seat];
const withFleet = (s: State, seat: number, fleet: number[]): State => ({ ...s, fleets: s.fleets.map((f, p) => (p === seat ? fleet : f)) });

/** Đặt (hoặc dời) thuyền `ship` với đầu ở `at`. Chồng lên thuyền khác thì không được. */
export function place(s: State, seat: number, ship: number, at: number, vertical: boolean): State {
  if (!mine(s, seat)) return s;
  const cells = cellsOf(ship, at, vertical);
  if (!cells) return s;
  const rest = without(s.fleets[seat]!, ship);
  if (cells.some((c) => rest[c] !== 0)) return s;
  return withFleet(s, seat, rest.map((c, i) => (cells.includes(i) ? ship + 1 : c)));
}

export function clear(s: State, seat: number): State {
  return mine(s, seat) && s.fleets[seat]!.some(Boolean) ? withFleet(s, seat, Array(SIZE * SIZE).fill(0)) : s;
}

/** Xếp ngẫu nhiên cả đội thuyền (xếp lại từ đầu). */
export function randomize(s: State, seat: number, shuffle: Shuffle): State {
  if (!mine(s, seat)) return s;
  let fleet: number[] = Array(SIZE * SIZE).fill(0);
  SHIPS.forEach((_, ship) => {
    const options = shuffle(Array.from({ length: SIZE * SIZE * 2 }, (_, i) => i)).find((i) => {
      const cells = cellsOf(ship, i >> 1, (i & 1) === 1);
      return cells !== null && cells.every((c) => fleet[c] === 0);
    })!;
    const cells = cellsOf(ship, options >> 1, (options & 1) === 1)!;
    fleet = fleet.map((c, i) => (cells.includes(i) ? ship + 1 : c));
  });
  return withFleet(s, seat, fleet);
}

/** Xếp xong: hết sửa được. Cả hai xong thì bắt đầu bắn, người thứ nhất bắn trước. */
export function ready(s: State, seat: number): State {
  if (!mine(s, seat) || !complete(s.fleets[seat]!)) return s;
  const flags = s.ready.map((r, p) => r || p === seat);
  return flags.every(Boolean) ? { ...s, ready: flags, phase: 'ban', turn: 0 } : { ...s, ready: flags };
}

/** Thuyền `ship` của biển `sea` đã bị bắn chìm chưa. */
export const sunk = (s: State, sea: number, ship: number) =>
  s.fleets[sea]!.every((c, i) => c !== ship + 1 || s.hits[sea]![i] === 2);

/** Số thuyền còn nổi của biển `sea`. */
export const afloat = (s: State, sea: number) => SHIPS.filter((_, k) => !sunk(s, sea, k)).length;

/** Người đang tới lượt bắn vào ô `at` biển đối phương. Trúng hay trượt đều mất lượt. */
export function fire(s: State, at: number): State {
  const sea = 1 - s.turn;
  if (s.phase !== 'ban' || s.over || !Number.isInteger(at) || at < 0 || at >= SIZE * SIZE || s.hits[sea]![at] !== 0) return s;
  const hit = s.fleets[sea]![at] !== 0;
  const hits = s.hits.map((h, p) => (p === sea ? h.map((c, i) => (i === at ? (hit ? 2 : 1) : c)) : h));
  const next: State = { ...s, hits, last: { sea, at } };
  if (afloat(next, sea) === 0) return { ...next, over: true, winner: s.turn };
  return { ...next, turn: sea };
}

/**
 * Phần bàn một ghế được thấy: thuyền của đối phương chỉ lộ ở ô đã bị bắn trúng, hết ván thì lộ hết.
 * `seat` null (người xem, hoặc bàn khai cuộc của phòng): không thấy thuyền nào.
 */
export const view = (s: State, seat: number | null): State =>
  s.over ? s : { ...s, fleets: s.fleets.map((f, p) => (p === seat ? f : f.map((c, i) => (s.hits[p]![i] === 2 ? c : 0)))) };
