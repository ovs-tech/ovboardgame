// Đảo khai hoang: thu tài nguyên theo xúc xắc, dựng đường, làng, thành; đủ 10 điểm thì thắng.
import { tr } from '../i18n';
import { who } from '../names';
import { COAST, EDGES, edgesAt, HEXES, neighbours, VERTICES } from './board.ts';

export const RES = [
  { name: tr('Gỗ'), icon: '🌲', color: '#3f7d46' },
  { name: tr('Gạch'), icon: '🧱', color: '#c0653d' },
  { name: tr('Lúa'), icon: '🌾', color: '#e0b84a' },
  { name: tr('Cừu'), icon: '🐑', color: '#9ccf6b' },
  { name: tr('Quặng'), icon: '⛰️', color: '#8a8f99' },
];
export const DESERT = 5;
export const COST = { road: [1, 1, 0, 0, 0], village: [1, 1, 1, 1, 0], city: [0, 0, 2, 0, 3], dev: [0, 0, 1, 1, 1] };
export type Dev = 'linh' | 'diem' | 'duong' | 'mua' | 'docquyen';
export const DEVS: Record<Dev, { name: string; icon: string }> = {
  linh: { name: tr('Lính canh'), icon: '💂' },
  diem: { name: tr('Công trạng'), icon: '🏅' },
  duong: { name: tr('Mở 2 đường'), icon: '🛤️' },
  mua: { name: tr('Được mùa'), icon: '🎁' },
  docquyen: { name: tr('Độc quyền'), icon: '📜' },
};

export interface Player {
  res: number[];
  devs: Dev[];
  fresh: Dev[]; // vừa mua, lượt sau mới dùng
  knights: number;
  discard: number; // số lá còn phải bỏ
}
export type State = {
  terrain: number[];
  numbers: number[]; // 0 ở sa mạc
  ports: { edge: number; res: number }[]; // res -1 là cảng 3:1
  villages: (number | null)[]; // theo đỉnh: chủ
  cities: boolean[];
  roads: (number | null)[]; // theo cạnh: chủ
  robber: number;
  players: Player[];
  devs: Dev[];
  phase: 'setup-village' | 'setup-road' | 'roll' | 'discard' | 'robber' | 'main';
  setup: number; // số lượt đặt đầu ván đã xong
  lastVillage: number;
  dice: number[];
  played: boolean; // đã dùng một lá phát triển lượt này
  freeRoads: number;
  offer: { give: number[]; want: number[] } | null;
  after: 'roll' | 'main'; // dời xong cướp thì về đâu
  longest: number | null;
  army: number | null;
  turn: number;
  log: string;
  winner: number | null;
  over: boolean;
};

type Shuffle = <T>(list: T[]) => T[];
const times = <T>(value: T, n: number): T[] => Array(n).fill(value);
const name = (p: number) => `${who(p)}`;
const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);

export function deal(count: number, shuffle: Shuffle): State {
  const terrain = shuffle([...times(0, 4), ...times(1, 3), ...times(2, 4), ...times(3, 4), ...times(4, 3), DESERT]);
  const chips = [2, 3, 3, 4, 4, 5, 5, 6, 6, 8, 8, 9, 9, 10, 10, 11, 11, 12];
  let numbers: number[] = [];
  // Tránh 6 và 8 nằm cạnh nhau.
  for (let tries = 0; tries < 50; tries++) {
    const bag = shuffle(chips);
    numbers = terrain.map((t) => (t === DESERT ? 0 : bag.pop()!));
    const red = HEXES.map((_, i) => i).filter((i) => numbers[i] === 6 || numbers[i] === 8);
    if (!red.some((a) => red.some((b) => a < b && HEXES[a]!.corners.some((v) => HEXES[b]!.corners.includes(v))))) break;
  }
  const kinds = shuffle([-1, -1, -1, -1, 0, 1, 2, 3, 4]);
  return {
    terrain, numbers,
    ports: kinds.map((res, i) => ({ edge: COAST[Math.floor((i * COAST.length) / 9)]!, res })),
    villages: VERTICES.map(() => null), cities: VERTICES.map(() => false), roads: EDGES.map(() => null),
    robber: terrain.indexOf(DESERT),
    players: Array.from({ length: count }, () => ({ res: times(0, 5), devs: [], fresh: [], knights: 0, discard: 0 })),
    devs: shuffle<Dev>([...times<Dev>('linh', 14), ...times<Dev>('diem', 5), ...times<Dev>('duong', 2), ...times<Dev>('mua', 2), ...times<Dev>('docquyen', 2)]),
    phase: 'setup-village', setup: 0, lastVillage: -1, dice: [], played: false, freeRoads: 0, offer: null,
    after: 'main', longest: null, army: null, turn: 0, log: '', winner: null, over: false,
  };
}

/** Đường dài nhất của một người (không đi qua làng đối phương, không lặp cạnh). */
export function roadLength(s: State, p: number): number {
  const used = new Set<number>();
  const walk = (v: number, first: boolean): number => {
    if (!first && s.villages[v] !== null && s.villages[v] !== p) return 0;
    let best = 0;
    for (const e of edgesAt(v)) {
      if (s.roads[e] !== p || used.has(e)) continue;
      used.add(e);
      best = Math.max(best, 1 + walk(EDGES[e]![0] === v ? EDGES[e]![1] : EDGES[e]![0], false));
      used.delete(e);
    }
    return best;
  };
  return Math.max(0, ...VERTICES.map((_, v) => walk(v, true)));
}

export function points(s: State, p: number, hidden = true): number {
  const built = s.villages.reduce<number>((n, owner, v) => n + (owner === p ? (s.cities[v] ? 2 : 1) : 0), 0);
  const secret = hidden ? [...s.players[p]!.devs, ...s.players[p]!.fresh].filter((d) => d === 'diem').length : 0;
  return built + secret + (s.longest === p ? 2 : 0) + (s.army === p ? 2 : 0);
}

/** Cập nhật hai danh hiệu rồi xem người đang đi đã thắng chưa. */
function settle(s: State): State {
  const lengths = s.players.map((_, p) => roadLength(s, p));
  const top = Math.max(...lengths);
  let longest = s.longest;
  if (longest === null || lengths[longest]! < top) {
    const leaders = lengths.flatMap((n, p) => (n === top ? [p] : []));
    longest = top >= 5 && leaders.length === 1 ? leaders[0]! : null;
  }
  let army = s.army;
  s.players.forEach((pl, p) => { if (pl.knights >= 3 && (army === null || pl.knights > s.players[army]!.knights)) army = p; });
  const next = { ...s, longest, army };
  const setup = next.phase.startsWith('setup');
  return !setup && points(next, next.turn) >= 10 ? { ...next, over: true, winner: next.turn } : next;
}

export const canVillage = (s: State, p: number, v: number, free = false) =>
  s.villages[v] === null && neighbours(v).every((n) => s.villages[n] === null)
  && (free || edgesAt(v).some((e) => s.roads[e] === p));

export function canRoad(s: State, p: number, e: number): boolean {
  if (s.roads[e] !== null) return false;
  if (s.phase === 'setup-road') return EDGES[e]!.includes(s.lastVillage);
  return EDGES[e]!.some((v) => s.villages[v] === p
    || (s.villages[v] === null && edgesAt(v).some((x) => x !== e && s.roads[x] === p)));
}

export const afford = (s: State, p: number, cost: number[]) => cost.every((n, r) => s.players[p]!.res[r]! >= n);
const count = (s: State, p: number, what: 'road' | 'village' | 'city') =>
  what === 'road' ? s.roads.filter((o) => o === p).length
    : s.villages.filter((o, v) => o === p && s.cities[v] === (what === 'city')).length;
export const LIMIT = { road: 15, village: 5, city: 4 };

const patch = (s: State, p: number, change: Partial<Player>) => s.players.map((pl, i) => (i === p ? { ...pl, ...change } : pl));
const pay = (s: State, p: number, cost: number[]) => patch(s, p, { res: s.players[p]!.res.map((n, r) => n - cost[r]!) });
/** Được trả tài nguyên không giới hạn: kho ngân hàng coi như đủ. */
const gain = (s: State, p: number, add: number[]) => patch(s, p, { res: s.players[p]!.res.map((n, r) => n + add[r]!) });

export function village(s: State, v: number): State {
  const p = s.turn;
  if (s.over) return s;
  if (s.phase === 'setup-village') {
    if (!canVillage(s, p, v, true)) return s;
    let next: State = { ...s, villages: s.villages.map((o, i) => (i === v ? p : o)), lastVillage: v, phase: 'setup-road' };
    // Làng đặt lượt hai được nhận tài nguyên quanh nó.
    if (s.setup >= s.players.length) {
      const add = times(0, 5);
      HEXES.forEach((h, i) => { if (h.corners.includes(v) && s.terrain[i] !== DESERT) add[s.terrain[i]!]!++; });
      next = { ...next, players: gain(next, p, add) };
    }
    return next;
  }
  if (s.phase !== 'main' || !canVillage(s, p, v) || !afford(s, p, COST.village) || count(s, p, 'village') >= LIMIT.village) return s;
  return settle({ ...s, players: pay(s, p, COST.village), villages: s.villages.map((o, i) => (i === v ? p : o)) });
}

export function city(s: State, v: number): State {
  const p = s.turn;
  if (s.over || s.phase !== 'main' || s.villages[v] !== p || s.cities[v] || !afford(s, p, COST.city) || count(s, p, 'city') >= LIMIT.city) return s;
  return settle({ ...s, players: pay(s, p, COST.city), cities: s.cities.map((c, i) => c || i === v) });
}

export function road(s: State, e: number): State {
  const p = s.turn;
  if (s.over || !canRoad(s, p, e)) return s;
  const roads = s.roads.map((o, i) => (i === e ? p : o));
  if (s.phase === 'setup-road') {
    // Đặt theo vòng xuôi rồi ngược.
    const done = s.setup + 1;
    const n = s.players.length;
    const next = { ...s, roads, setup: done };
    if (done >= 2 * n) return { ...next, phase: 'roll', turn: 0 };
    return { ...next, phase: 'setup-village', turn: done < n ? done : 2 * n - 1 - done };
  }
  if (s.freeRoads > 0) return settle({ ...s, roads, freeRoads: s.freeRoads - 1 });
  if (s.phase !== 'main' || !afford(s, p, COST.road) || count(s, p, 'road') >= LIMIT.road) return s;
  return settle({ ...s, roads, players: pay(s, p, COST.road) });
}

export function roll(s: State, dice: number[]): State {
  if (s.over || s.phase !== 'roll') return s;
  const total = sum(dice);
  const next: State = { ...s, dice, log: tr('{0} đổ được {1}', name(s.turn), total) };
  if (total === 7) {
    const players = s.players.map((pl) => ({ ...pl, discard: sum(pl.res) > 7 ? Math.floor(sum(pl.res) / 2) : 0 }));
    return { ...next, players, after: 'main', phase: players.some((pl) => pl.discard) ? 'discard' : 'robber' };
  }
  let players = s.players;
  HEXES.forEach((h, i) => {
    if (s.numbers[i] !== total || s.robber === i) return;
    for (const v of h.corners) {
      const owner = s.villages[v];
      if (owner === null || owner === undefined) continue;
      players = players.map((pl, p) => (p === owner
        ? { ...pl, res: pl.res.map((n, r) => n + (r === s.terrain[i] ? (s.cities[v] ? 2 : 1) : 0)) } : pl));
    }
  });
  return { ...next, players, phase: 'main' };
}

export function discard(s: State, p: number, drop: number[]): State {
  const pl = s.players[p];
  if (s.over || s.phase !== 'discard' || !pl?.discard || sum(drop) !== pl.discard || !drop.every((n, r) => n >= 0 && n <= pl.res[r]!)) return s;
  const players = patch(s, p, { res: pl.res.map((n, r) => n - drop[r]!), discard: 0 });
  return { ...s, players, phase: players.some((x) => x.discard) ? 'discard' : 'robber' };
}

export const victims = (s: State, hex: number) =>
  [...new Set(HEXES[hex]!.corners.map((v) => s.villages[v]))].filter((o): o is number => o !== null && o !== s.turn && sum(s.players[o!]!.res) > 0);

export function rob(s: State, shuffle: Shuffle, hex: number, from: number | null): State {
  if (s.over || s.phase !== 'robber' || hex === s.robber || !HEXES[hex]) return s;
  const list = victims(s, hex);
  if (list.length ? !list.includes(from!) : from !== null) return s;
  const next: State = { ...s, robber: hex, phase: s.after };
  if (from === null) return next;
  const cards = s.players[from]!.res.flatMap((n, r) => times(r, n));
  const got = shuffle(cards)[0]!;
  const one = times(0, 5);
  one[got] = 1;
  next.players = pay(next, from, one);
  next.players = gain(next, s.turn, one);
  return { ...next, log: tr('{0} cướp một thẻ của {1}', name(s.turn), name(from)) };
}

export function buyDev(s: State): State {
  const p = s.turn;
  if (s.over || s.phase !== 'main' || !s.devs.length || !afford(s, p, COST.dev)) return s;
  const [card, ...devs] = s.devs;
  const next = { ...s, devs, players: pay(s, p, COST.dev) };
  next.players = patch(next, p, { fresh: [...s.players[p]!.fresh, card!] });
  return settle(next);
}

/** `a`, `b`: hai tài nguyên của Được mùa, hoặc tài nguyên của Độc quyền. */
export function useDev(s: State, card: Dev, a = 0, b = 0): State {
  const p = s.turn;
  const pl = s.players[p]!;
  const early = s.phase === 'roll' && card === 'linh';
  if (s.over || s.played || card === 'diem' || !pl.devs.includes(card) || (s.phase !== 'main' && !early)) return s;
  const devs = [...pl.devs];
  devs.splice(devs.indexOf(card), 1);
  let next: State = { ...s, played: true, players: patch(s, p, { devs }), log: tr('{0} dùng {1}', name(p), DEVS[card].name) };
  if (card === 'linh') {
    next.players = patch(next, p, { knights: pl.knights + 1 });
    next = { ...next, after: early ? 'roll' : 'main', phase: 'robber' };
  } else if (card === 'duong') next.freeRoads = Math.min(2, LIMIT.road - count(s, p, 'road'));
  else if (card === 'mua') {
    if (!RES[a] || !RES[b]) return s;
    const add = times(0, 5);
    add[a]!++;
    add[b]!++;
    next.players = gain(next, p, add);
  } else {
    if (!RES[a]) return s;
    const total = sum(s.players.map((x, i) => (i === p ? 0 : x.res[a]!)));
    next.players = next.players.map((x, i) => ({ ...x, res: x.res.map((n, r) => (r !== a ? n : i === p ? n + total : 0)) }));
  }
  return settle(next);
}

/** Giá đổi với ngân hàng của loại `r`: 4, hoặc 3/2 nếu có cảng. */
export function rate(s: State, p: number, r: number): number {
  const mine = s.ports.filter((port) => EDGES[port.edge]!.some((v) => s.villages[v] === p));
  return mine.some((x) => x.res === r) ? 2 : mine.some((x) => x.res === -1) ? 3 : 4;
}

export function bank(s: State, give: number, want: number): State {
  const p = s.turn;
  if (s.over || s.phase !== 'main' || give === want || !RES[want] || !RES[give]) return s;
  const n = rate(s, p, give);
  const res = s.players[p]!.res;
  if (res[give]! < n) return s;
  return { ...s, players: patch(s, p, { res: res.map((x, r) => x - (r === give ? n : 0) + (r === want ? 1 : 0)) }) };
}

export function offer(s: State, give: number[], want: number[]): State {
  if (s.over || s.phase !== 'main' || !sum(give) || !sum(want) || !afford(s, s.turn, give)) return s;
  return { ...s, offer: { give, want } };
}
export const cancel = (s: State): State => (s.offer ? { ...s, offer: null } : s);

export function accept(s: State, p: number): State {
  const o = s.offer;
  if (s.over || !o || p === s.turn || !s.players[p] || !afford(s, p, o.want) || !afford(s, s.turn, o.give)) return s;
  let next: State = { ...s, offer: null, log: tr('{0} đồng ý đổi', name(p)) };
  next.players = pay(next, s.turn, o.give);
  next.players = gain(next, s.turn, o.want);
  next.players = pay(next, p, o.want);
  next.players = gain(next, p, o.give);
  return next;
}

export function end(s: State): State {
  if (s.over || s.phase !== 'main') return s;
  const pl = s.players[s.turn]!;
  const players = patch(s, s.turn, { devs: [...pl.devs, ...pl.fresh], fresh: [] });
  // Người kế đủ điểm sẵn thì thắng ngay đầu lượt.
  return settle({ ...s, players, turn: (s.turn + 1) % s.players.length, phase: 'roll', played: false, freeRoads: 0, offer: null });
}

/** Người khác chỉ thấy số thẻ, không thấy loại gì; chồng thẻ phát triển bị che. */
export function view(s: State, seat: number | null): State {
  if (s.over) return s;
  const blank = (list: Dev[]) => list.map(() => 'an' as Dev);
  return {
    ...s, devs: blank(s.devs),
    players: s.players.map((pl, p) => (p === seat ? pl : {
      ...pl, res: [sum(pl.res), 0, 0, 0, 0], devs: blank(pl.devs), fresh: blank(pl.fresh),
    })),
  };
}
