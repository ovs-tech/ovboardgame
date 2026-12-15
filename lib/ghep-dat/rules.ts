// Ghép đất: đặt mảnh cho khớp cạnh, cắm người giữ thành, đường, tu viện, ruộng.
import { who } from '../names';
import { START, TILES } from './tiles.ts';

export type Kind = 'c' | 'r' | 'f' | 'm';
export interface Placed { x: number; y: number; tile: number; rot: number }
export interface Meeple { x: number; y: number; kind: Kind; i: number; owner: number }
export type State = {
  board: Placed[];
  bag: number[];
  tile: number | null; // mảnh đang cầm
  meeples: Meeple[];
  supply: number[];
  scores: number[];
  turn: number;
  log: string;
  winners: number[];
  over: boolean;
};

type Shuffle = <T>(list: T[]) => T[];
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]] as const;
export const at = (board: Placed[], x: number, y: number) => board.find((p) => p.x === x && p.y === y);
const turned = (side: number, rot: number) => (side + rot) % 4;

/** 'c', 'r' hoặc 'f' ở cạnh `side` sau khi xoay. */
export function edge(tile: number, rot: number, side: number) {
  const s = (side - rot + 4) % 4;
  const t = TILES[tile]!;
  return t.cities.some((g) => g.includes(s)) ? 'c' : t.roads.some((g) => g.includes(s)) ? 'r' : 'f';
}

export function fits(board: Placed[], tile: number, x: number, y: number, rot: number): boolean {
  if (at(board, x, y)) return false;
  let touches = false;
  const ok = DIRS.every(([dx, dy], d) => {
    const n = at(board, x + dx, y + dy);
    if (!n) return true;
    touches = true;
    return edge(n.tile, n.rot, (d + 2) % 4) === edge(tile, rot, d);
  });
  return ok && touches;
}

export function spots(board: Placed[], tile: number) {
  const seen = new Set<string>();
  const out: { x: number; y: number; rot: number }[] = [];
  for (const p of board) {
    for (const [dx, dy] of DIRS) {
      const x = p.x + dx;
      const y = p.y + dy;
      if (seen.has(`${x},${y}`) || at(board, x, y)) continue;
      seen.add(`${x},${y}`);
      for (let rot = 0; rot < 4; rot++) if (fits(board, tile, x, y, rot)) out.push({ x, y, rot });
    }
  }
  return out;
}

export interface Part { x: number; y: number; i: number }
export interface Feature {
  kind: Kind;
  parts: Part[];
  open: boolean; // còn cạnh chưa nối
}

/** Nối các phần cùng loại giữa các mảnh, bắt đầu từ một phần. */
export function feature(board: Placed[], x: number, y: number, kind: Kind, i: number): Feature {
  if (kind === 'm') {
    let around = 0;
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) if (at(board, x + dx, y + dy)) around++;
    return { kind, parts: [{ x, y, i }], open: around < 9 };
  }
  const seen = new Set<string>();
  const parts: Part[] = [];
  let open = false;
  const stack: Part[] = [{ x, y, i }];
  while (stack.length) {
    const part = stack.pop()!;
    const key = `${part.x},${part.y},${part.i}`;
    if (seen.has(key)) continue;
    seen.add(key);
    parts.push(part);
    const p = at(board, part.x, part.y)!;
    const t = TILES[p.tile]!;
    // Cạnh (thành, đường) hoặc nửa cạnh (ruộng) của phần này, sau khi xoay.
    const ends = kind === 'f'
      ? t.farms[part.i]!.at.map((h) => (h + 2 * p.rot) % 8)
      : (kind === 'c' ? t.cities : t.roads)[part.i]!.map((s) => turned(s, p.rot));
    for (const end of ends) {
      const d = kind === 'f' ? end >> 1 : end;
      const n = at(board, part.x + DIRS[d]![0], part.y + DIRS[d]![1]);
      if (!n) { open = true; continue; }
      const nt = TILES[n.tile]!;
      const back = (d + 2) % 4;
      const j = kind === 'f'
        ? nt.farms.findIndex((f) => f.at.some((h) => (h + 2 * n.rot) % 8 === 2 * back + (end % 2 ? 0 : 1)))
        : (kind === 'c' ? nt.cities : nt.roads).findIndex((g) => g.some((s) => turned(s, n.rot) === back));
      if (j >= 0) stack.push({ x: n.x, y: n.y, i: j });
    }
  }
  return { kind, parts, open };
}

const has = (f: Feature, m: Meeple) => m.kind === f.kind && f.parts.some((p) => p.x === m.x && p.y === m.y && p.i === m.i);
const tileCount = (f: Feature) => new Set(f.parts.map((p) => `${p.x},${p.y}`)).size;

/** Điểm của một vùng; `done` là tính lúc hoàn thành, ngược lại là cuối ván. */
export function worth(board: Placed[], f: Feature, done: boolean): number {
  if (f.kind === 'r') return tileCount(f);
  if (f.kind === 'c') {
    const shields = f.parts.filter((p) => TILES[at(board, p.x, p.y)!.tile]!.shield === p.i).length;
    return (tileCount(f) + shields) * (done ? 2 : 1);
  }
  const { x, y } = f.parts[0]!;
  if (f.kind === 'm') return board.filter((p) => Math.abs(p.x - x) <= 1 && Math.abs(p.y - y) <= 1).length;
  // Ruộng: 3 điểm mỗi thành đã xong nằm kề.
  const cities = new Set<string>();
  for (const part of f.parts) {
    for (const i of TILES[at(board, part.x, part.y)!.tile]!.farms[part.i]!.cities) {
      const city = feature(board, part.x, part.y, 'c', i);
      if (!city.open) cities.add(city.parts.map((p) => `${p.x},${p.y},${p.i}`).sort()[0]!);
    }
  }
  return cities.size * 3;
}

/** Chủ vùng là người cắm nhiều nhất; bằng nhau thì cùng được. */
function award(s: State, f: Feature, points: number): State {
  const inside = s.meeples.filter((m) => has(f, m));
  if (!inside.length) return s;
  const count = s.scores.map((_, p) => inside.filter((m) => m.owner === p).length);
  const most = Math.max(...count);
  return {
    ...s,
    scores: s.scores.map((v, p) => v + (count[p] === most ? points : 0)),
    meeples: s.meeples.filter((m) => !inside.includes(m)),
    supply: s.supply.map((v, p) => v + count[p]!),
  };
}

export function deal(count: number, shuffle: Shuffle): State {
  const bag = shuffle(TILES.flatMap((t, i) => Array<number>(t.n - (i === START ? 1 : 0)).fill(i)));
  return draw({
    board: [{ x: 0, y: 0, tile: START, rot: 0 }], bag, tile: null, meeples: [],
    supply: Array(count).fill(7), scores: Array(count).fill(0), turn: 0, log: '', winners: [], over: false,
  });
}

/** Lấy mảnh kế đặt được; hết túi thì tính điểm cuối ván. */
function draw(s: State): State {
  const i = s.bag.findIndex((tile) => spots(s.board, tile).length);
  if (i >= 0) return { ...s, tile: s.bag[i]!, bag: s.bag.slice(i + 1) };
  let next: State = { ...s, tile: null, bag: [] };
  // Ruộng tính trước để mọi thành còn nguyên trên bàn.
  for (const m of [...s.meeples].sort((a, b) => Number(b.kind === 'f') - Number(a.kind === 'f'))) {
    if (!next.meeples.includes(m)) continue;
    const f = feature(next.board, m.x, m.y, m.kind, m.i);
    next = award(next, f, worth(next.board, f, false));
  }
  const best = Math.max(...next.scores);
  return { ...next, over: true, winners: next.scores.flatMap((v, p) => (v === best ? [p] : [])) };
}

/** Những chỗ cắm người được trên mảnh sắp đặt. */
export function claims(s: State, x: number, y: number, rot: number): { kind: Kind; i: number }[] {
  if (s.tile === null || !s.supply[s.turn] || !fits(s.board, s.tile, x, y, rot)) return [];
  const t = TILES[s.tile]!;
  const board = [...s.board, { x, y, tile: s.tile, rot }];
  const all: { kind: Kind; i: number }[] = [
    ...t.cities.map((_, i) => ({ kind: 'c' as const, i })),
    ...t.roads.map((_, i) => ({ kind: 'r' as const, i })),
    ...(t.cloister ? [{ kind: 'm' as const, i: 0 }] : []),
    ...t.farms.map((_, i) => ({ kind: 'f' as const, i })),
  ];
  return all.filter(({ kind, i }) => {
    const f = feature(board, x, y, kind, i);
    return !s.meeples.some((m) => has(f, m));
  });
}

export function place(s: State, x: number, y: number, rot: number, claim: { kind: Kind; i: number } | null): State {
  if (s.over || s.tile === null || !fits(s.board, s.tile, x, y, rot)) return s;
  if (claim && !claims(s, x, y, rot).some((c) => c.kind === claim.kind && c.i === claim.i)) return s;
  const board = [...s.board, { x, y, tile: s.tile, rot }];
  let next: State = { ...s, board, log: '' };
  if (claim) {
    next.meeples = [...s.meeples, { x, y, ...claim, owner: s.turn }];
    next.supply = s.supply.map((v, p) => v - (p === s.turn ? 1 : 0));
  }
  // Chấm các thành, đường, tu viện vừa hoàn thành.
  for (const m of next.meeples) {
    if (m.kind === 'f' || !next.meeples.includes(m)) continue;
    const f = feature(board, m.x, m.y, m.kind, m.i);
    if (!f.open) next = award(next, f, worth(board, f, true));
  }
  const gained = next.scores.flatMap((v, p) => (v > s.scores[p]! ? [`${who(p)} +${v - s.scores[p]!}`] : []));
  return draw({ ...next, log: gained.join(', '), turn: (s.turn + 1) % s.scores.length });
}
