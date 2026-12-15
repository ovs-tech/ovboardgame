import { tr } from '../i18n';
import { who } from '../names';
// Luật cờ tỉ phú (bản tự thiết kế, địa danh Việt Nam): hàm thuần. Máy làm ngân hàng.

export type Square =
  | { kind: 'city'; name: string; price: number; group: number }
  | { kind: 'port'; name: string; price: number }
  | { kind: 'tax'; name: string; amount: number }
  | { kind: 'start' | 'chance' | 'rest' | 'jam'; name: string };

const city = (name: string, price: number, group: number): Square => ({ kind: 'city', name, price, group });
const port = (name: string): Square => ({ kind: 'port', name, price: 150 });
const chance: Square = { kind: 'chance', name: tr('Cơ hội') };

export const SQUARES: Square[] = [
  { kind: 'start', name: tr('Xuất phát') },
  city(tr('Cà Mau'), 60, 0), city(tr('Cần Thơ'), 70, 0), chance, city(tr('Vũng Tàu'), 100, 1), port(tr('Bến xe')), city(tr('Biên Hoà'), 110, 1),
  { kind: 'rest', name: tr('Trà đá') },
  city(tr('Đà Lạt'), 130, 2), chance, city(tr('Nha Trang'), 140, 2), port(tr('Ga tàu')), city(tr('Pleiku'), 150, 2), { kind: 'tax', name: tr('Thuế'), amount: 100 },
  { kind: 'rest', name: tr('Nghỉ mát') },
  city(tr('Đà Nẵng'), 180, 3), city(tr('Hội An'), 190, 3), chance, city(tr('Huế'), 200, 3), port(tr('Cảng')), city(tr('Vinh'), 210, 4),
  { kind: 'jam', name: tr('Kẹt xe') },
  city(tr('Hạ Long'), 230, 4), chance, city(tr('Hải Phòng'), 260, 5), port(tr('Sân bay')), city(tr('Hà Nội'), 300, 5), city('TP.HCM', 320, 5),
];

export const START_MONEY = 1000;
export const SALARY = 150;
export const MAX_HOUSES = 3;
export const ROUNDS = 20;

/** Thẻ cơ hội: cộng/trừ tiền. */
export const CARDS: [string, number][] = [
  [tr('Trúng vé số'), 120], [tr('Lì xì Tết'), 60], [tr('Bán được mẻ cà phê'), 90], [tr('Được hoàn thuế'), 40],
  [tr('Đám cưới bạn thân'), -50], [tr('Sửa xe máy'), -40], [tr('Phạt không đội mũ bảo hiểm'), -70], [tr('Mời cả xóm đi nhậu'), -100],
];

export type State = {
  turn: number;
  pos: number[];
  money: number[];
  out: boolean[];
  skip: boolean[]; // mất lượt kế tiếp
  owner: (number | null)[];
  houses: number[];
  dice: number[] | null;
  phase: 'roll' | 'move' | 'buy';
  round: number;
  note: string; // chuyện vừa xảy ra, để người chơi đọc
  over: boolean;
  winner: number | null;
};

export const newGame = (count: number): State => ({
  turn: 0,
  pos: Array(count).fill(0),
  money: Array(count).fill(START_MONEY),
  out: Array(count).fill(false),
  skip: Array(count).fill(false),
  owner: SQUARES.map(() => null),
  houses: SQUARES.map(() => 0),
  dice: null,
  phase: 'roll',
  round: 1,
  note: '',
  over: false,
  winner: null,
});

export { who };

export function rent(s: State, i: number): number {
  const square = SQUARES[i]!;
  const owner = s.owner[i];
  if (square.kind === 'port') {
    const owned = SQUARES.filter((q, j) => q.kind === 'port' && s.owner[j] === owner).length;
    return 25 * 2 ** (owned - 1);
  }
  if (square.kind !== 'city') return 0;
  const houses = s.houses[i]!;
  const whole = SQUARES.every((q, j) => q.kind !== 'city' || q.group !== square.group || s.owner[j] === owner);
  return (square.price / 5) * (houses ? [1, 3, 6, 10][houses]! : whole ? 2 : 1);
}

/** Giá mua (ô chưa chủ) hoặc giá xây thêm nhà (ô của mình); 0 nếu không có gì để quyết định. */
export function offer(s: State): number {
  const i = s.pos[s.turn]!;
  const square = SQUARES[i]!;
  if (square.kind !== 'city' && square.kind !== 'port') return 0;
  const price = s.owner[i] === null ? square.price
    : s.owner[i] === s.turn && square.kind === 'city' && s.houses[i]! < MAX_HOUSES ? square.price / 2
    : 0;
  return price <= s.money[s.turn]! ? price : 0;
}

const worth = (s: State, i: number) => {
  const square = SQUARES[i]!;
  return 'price' in square ? square.price * (1 + s.houses[i]! / 2) : 0;
};
export const assets = (s: State, seat: number) =>
  s.money[seat]! + s.owner.reduce<number>((sum, o, i) => sum + (o === seat ? worth(s, i) : 0), 0);

const set = <T>(list: T[], i: number, v: T) => list.map((x, j) => (j === i ? v : x));
const say = (s: State, text: string): State => ({ ...s, note: s.note ? `${s.note} ${text}` : text });
const pay = (s: State, seat: number, amount: number): State => ({ ...s, money: set(s.money, seat, s.money[seat]! + amount) });

/** Âm tiền: bán đất rẻ nhất lấy nửa giá cho tới khi đủ, không đủ thì phá sản. */
function cover(s: State, seat: number): State {
  while (s.money[seat]! < 0) {
    const mine = s.owner.flatMap((o, i) => (o === seat ? [i] : [])).sort((a, b) => worth(s, a) - worth(s, b));
    const i = mine[0];
    if (i === undefined) {
      // ponytail: chủ đất vẫn nhận đủ tiền thuê, ngân hàng chịu phần thiếu.
      return say({ ...s, out: set(s.out, seat, true) }, tr('{0} phá sản.', who(seat)));
    }
    s = pay(s, seat, worth(s, i) / 2);
    s = say({ ...s, owner: set(s.owner, i, null), houses: set(s.houses, i, 0) }, tr('Bán {0}.', SQUARES[i]!.name));
  }
  return s;
}

function finish(s: State, winner: number): State {
  return say({ ...s, over: true, winner, dice: null, phase: 'roll' }, tr('{0} thắng!', who(winner)));
}

/** Chuyển lượt: tự bỏ qua người phá sản và người đang mất lượt. */
function endTurn(s: State): State {
  const alive = s.out.flatMap((out, i) => (out ? [] : [i]));
  if (alive.length === 1) return finish(s, alive[0]!);
  let { turn, round, skip } = s;
  for (;;) {
    turn = (turn + 1) % s.pos.length;
    if (turn === 0) round++;
    if (s.out[turn]) continue;
    if (!skip[turn]) break;
    skip = set(skip, turn, false);
    s = say(s, tr('{0} mất lượt.', who(turn)));
  }
  if (round > ROUNDS) return finish(s, alive.reduce((best, p) => (assets(s, p) > assets(s, best) ? p : best)));
  return { ...s, turn, round, skip, dice: null, phase: 'roll' };
}

export function roll(s: State, dice: number[]): State {
  if (s.over || s.phase !== 'roll') return s;
  return { ...s, dice, phase: 'move', note: '' };
}

/** Đi quân theo xúc xắc; `card` chọn thẻ cơ hội nếu rơi vào ô đó. */
export function move(s: State, card: number): State {
  if (s.over || s.phase !== 'move') return s;
  const seat = s.turn;
  const raw = s.pos[seat]! + s.dice!.reduce((a, b) => a + b, 0);
  const to = raw % SQUARES.length;
  s = { ...s, pos: set(s.pos, seat, to) };
  if (raw >= SQUARES.length) s = say(pay(s, seat, SALARY), tr('Qua Xuất phát, nhận {0}.', SALARY));
  const square = SQUARES[to]!;
  const owner = s.owner[to];
  if (square.kind === 'tax') s = say(pay(s, seat, -square.amount), tr('Đóng thuế {0}.', square.amount));
  if (square.kind === 'jam') s = say({ ...s, skip: set(s.skip, seat, true) }, tr('Kẹt xe, mất lượt sau.'));
  if (square.kind === 'chance') {
    const [text, amount] = CARDS[card % CARDS.length]!;
    s = say(pay(s, seat, amount), `${text}: ${amount > 0 ? '+' : ''}${amount}.`);
  }
  if (owner !== null && owner !== undefined && owner !== seat) {
    const due = rent(s, to);
    s = say(pay(pay(s, seat, -due), owner, due), tr('Trả {0} {1} tiền thuê {2}.', who(owner), due, square.name));
  }
  s = cover(s, seat);
  return !s.out[seat] && offer(s) ? { ...s, phase: 'buy' } : endTurn(s);
}

/** Quyết định mua đất hoặc xây nhà. */
export function decide(s: State, yes: boolean): State {
  if (s.over || s.phase !== 'buy') return s;
  if (!yes) return endTurn({ ...s, note: '' });
  const seat = s.turn;
  const i = s.pos[seat]!;
  const price = offer(s);
  const built = s.owner[i] === seat;
  const next = {
    ...pay(s, seat, -price),
    owner: set(s.owner, i, seat),
    houses: built ? set(s.houses, i, s.houses[i]! + 1) : s.houses,
    note: `${who(seat)} ${built ? tr('xây nhà ở') : 'mua'} ${SQUARES[i]!.name}.`,
  };
  return endTurn(next);
}
