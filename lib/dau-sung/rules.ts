// Đấu súng miền biên: vai ẩn, bắn nhau theo tầm. Hàm thuần.
import { tr } from '../i18n';
import { who } from '../names';
import { CARDS, CUONG, DECK, HAU, HEROES, KEN, LANG, LE, LI, MA, THUNG, TRANG, TRUM, XA, type Kind } from './cards.ts';

export type Role = 'canhsat' | 'pho' | 'cuop' | 'phan';
export const ROLE_NAMES: Record<Role, string> = { canhsat: tr('Cảnh trưởng'), pho: tr('Cảnh phó'), cuop: tr('Cướp'), phan: tr('Kẻ hai mang') };

export interface Player {
  role: Role;
  hero: number;
  life: number;
  max: number;
  hand: Kind[];
  gear: Kind[];
}
export type State = {
  players: Player[];
  deck: Kind[];
  discard: Kind[];
  turn: number;
  shot: boolean; // lượt này đã nổ súng
  // Đang chờ người ở đầu `queue` đáp lại.
  pending: { kind: 'ban' | 'phuckich' | 'thachdau' | 'chophien'; by: number; queue: number[]; need: number } | null;
  shop: Kind[];
  log: string[];
  winner: string | null;
  over: boolean;
};

type Shuffle = <T>(list: T[]) => T[];
const ROLES: Role[] = ['canhsat', 'phan', 'cuop', 'cuop', 'pho', 'cuop', 'pho'];
const name = (p: number) => `${who(p)}`;

export function deal(count: number, shuffle: Shuffle): State {
  const roles = shuffle(ROLES.slice(0, count));
  const heroes = shuffle(HEROES.map((_, i) => i));
  const s: State = {
    players: roles.map((role, p) => {
      const max = HEROES[heroes[p]!]!.life + (role === 'canhsat' ? 1 : 0);
      return { role, hero: heroes[p]!, life: max, max, hand: [], gear: [] };
    }),
    deck: shuffle(DECK), discard: [], turn: roles.indexOf('canhsat'), shot: false, pending: null, shop: [], log: [], winner: null, over: false,
  };
  for (let p = 0; p < count; p++) take(s, p, s.players[p]!.life, shuffle);
  take(s, s.turn, 2, shuffle);
  return s;
}

// Các hàm dưới sửa trực tiếp trên bản sao do `edit` tạo ra.
const edit = (s: State): State => ({
  ...s,
  players: s.players.map((p) => ({ ...p, hand: [...p.hand], gear: [...p.gear] })),
  deck: [...s.deck], discard: [...s.discard], shop: [...s.shop], log: [...s.log],
  pending: s.pending && { ...s.pending, queue: [...s.pending.queue] },
});
const say = (s: State, text: string) => { s.log = [...s.log, text].slice(-4); };
function pop(s: State, shuffle: Shuffle): Kind {
  if (!s.deck.length) {
    s.deck = shuffle(s.discard);
    s.discard = [];
  }
  return s.deck.shift() ?? 'ne';
}
function take(s: State, p: number, n: number, shuffle: Shuffle) {
  for (let i = 0; i < n; i++) s.players[p]!.hand.push(pop(s, shuffle));
}
function toss(s: State, p: number, kind: Kind) {
  const hand = s.players[p]!.hand;
  hand.splice(hand.indexOf(kind), 1);
  s.discard.push(kind);
}
/** Cô Tay Trắng rút ngay khi hết bài. */
function refill(s: State, shuffle: Shuffle) {
  s.players.forEach((pl, p) => { if (pl.hero === TRANG && pl.life > 0 && !pl.hand.length) take(s, p, 1, shuffle); });
}
/** Lật bài phán: tỉ lệ ra ♥ là 1/4, ♠ 2–9 là 1/6. */
const flip = (shuffle: Shuffle, odds: number) => shuffle(Array.from({ length: odds }, (_, i) => i))[0] === 0;

export const alive = (s: State) => s.players.map((_, p) => p).filter((p) => s.players[p]!.life > 0);

export function distance(s: State, from: number, to: number): number {
  const ring = s.players.map((_, p) => p).filter((p) => s.players[p]!.life > 0 || p === from);
  const gap = Math.abs(ring.indexOf(from) - ring.indexOf(to));
  const a = s.players[from]!;
  const b = s.players[to]!;
  return Math.max(1, Math.min(gap, ring.length - gap)
    + (b.gear.includes('nguahoang') ? 1 : 0) + (b.hero === MA ? 1 : 0)
    - (a.gear.includes('ongngam') ? 1 : 0) - (a.hero === HAU ? 1 : 0));
}
export const reach = (p: Player) => Math.max(1, ...p.gear.map((k) => CARDS[k].range ?? 0));
const isGun = (k: Kind) => CARDS[k].range !== undefined;

function damage(s: State, p: number, n: number, by: number | null, shuffle: Shuffle) {
  const pl = s.players[p]!;
  pl.life -= n;
  say(s, tr('{0} mất {1} máu', name(p), n));
  while (pl.life <= 0 && alive(s).length >= 2 && pl.hand.includes('ruou')) {
    toss(s, p, 'ruou');
    pl.life++;
    say(s, tr('{0} nốc rượu gượng dậy', name(p)));
  }
  if (pl.life > 0) {
    if (pl.hero === LI) take(s, p, n, shuffle);
    if (pl.hero === TRUM && by !== null && by !== p) {
      const from = s.players[by]!.hand;
      if (from.length) pl.hand.push(from.splice(from.indexOf(shuffle([...from])[0]!), 1)[0]!);
    }
    return;
  }
  pl.life = 0;
  say(s, tr('{0} gục, là {1}', name(p), ROLE_NAMES[pl.role]));
  const loot = [...pl.hand, ...pl.gear];
  pl.hand = [];
  pl.gear = [];
  const vulture = alive(s).find((q) => s.players[q]!.hero === KEN);
  if (vulture === undefined) s.discard.push(...loot);
  else s.players[vulture]!.hand.push(...loot);
  judge(s);
  if (s.over || by === null || by === p || s.players[by]!.life <= 0) return;
  if (pl.role === 'cuop') take(s, by, 3, shuffle);
  if (pl.role === 'pho' && s.players[by]!.role === 'canhsat') {
    const killer = s.players[by]!;
    s.discard.push(...killer.hand, ...killer.gear);
    killer.hand = [];
    killer.gear = [];
  }
}

function judge(s: State) {
  const left = alive(s).map((p) => s.players[p]!.role);
  if (!left.includes('canhsat')) s.winner = left.length === 1 && left[0] === 'phan' ? tr('Kẻ hai mang') : tr('Bọn cướp');
  else if (!left.includes('cuop') && !left.includes('phan')) s.winner = tr('Phe Cảnh trưởng');
  if (s.winner) {
    s.over = true;
    s.pending = null;
  }
}

/** Chuyển lượt: xử lý thuốc nổ, trại giam rồi rút 2 lá. */
function advance(s: State, shuffle: Shuffle) {
  let at = s.turn;
  for (let guard = 0; guard < 20 && !s.over; guard++) {
    do at = (at + 1) % s.players.length; while (s.players[at]!.life <= 0);
    s.turn = at;
    s.shot = false;
    const pl = s.players[at]!;
    if (pl.gear.includes('thuocno')) {
      pl.gear.splice(pl.gear.indexOf('thuocno'), 1);
      if (flip(shuffle, 6)) {
        s.discard.push('thuocno');
        say(s, tr('Thuốc nổ phát nổ ở {0}!', name(at)));
        damage(s, at, 3, null, shuffle);
        if (pl.life <= 0) continue;
      } else {
        let next = at;
        do next = (next + 1) % s.players.length; while (s.players[next]!.life <= 0);
        s.players[next]!.gear.push('thuocno');
      }
    }
    if (pl.gear.includes('traigiam')) {
      pl.gear.splice(pl.gear.indexOf('traigiam'), 1);
      s.discard.push('traigiam');
      if (!flip(shuffle, 4)) {
        say(s, tr('{0} ngồi trại giam, mất lượt', name(at)));
        continue;
      }
      say(s, tr('{0} vượt ngục', name(at)));
    }
    take(s, at, 2, shuffle);
    return;
  }
}

/** Người đang phải bấm. */
export const actor = (s: State) => s.pending?.queue[0] ?? s.turn;

const clockwise = (s: State, from: number) =>
  s.players.map((_, i) => (from + i) % s.players.length).filter((p) => s.players[p]!.life > 0);

/** Thùng gỗ: lật ♥ thì tính như một lá Né. */
function barrel(s: State, shuffle: Shuffle) {
  const p = s.pending;
  if (!p || p.kind !== 'ban') return;
  const pl = s.players[p.queue[0]!]!;
  const tries = Number(pl.gear.includes('thung')) + Number(pl.hero === THUNG);
  for (let i = 0; i < tries; i++) {
    if (!flip(shuffle, 4)) continue;
    say(s, tr('{0} nấp sau thùng gỗ', name(p.queue[0]!)));
    if (--p.need === 0) return advanceQueue(s, shuffle);
  }
}
function advanceQueue(s: State, shuffle: Shuffle) {
  const p = s.pending!;
  p.queue.shift();
  while (p.queue.length && s.players[p.queue[0]!]!.life <= 0) p.queue.shift();
  if (!p.queue.length) {
    s.pending = null;
    s.discard.push(...s.shop);
    s.shop = [];
    return;
  }
  if (p.kind === 'ban') {
    p.need = s.players[p.by]!.hero === XA ? 2 : 1;
    barrel(s, shuffle);
  }
}

/** Lá `kind` đánh được vào `target` không (target -1 với lá không cần chọn người). */
export function canPlay(s: State, kind: Kind, target = -1): boolean {
  const me = s.players[s.turn]!;
  if (s.over || s.pending || !me.hand.includes(kind)) return false;
  const card = CARDS[kind];
  const foe = target !== s.turn ? s.players[target] : undefined;
  const open = !!foe && foe.life > 0;
  if (kind === 'ne') return me.hero === LE && canShoot(s, target);
  if (kind === 'ban') return canShoot(s, target);
  if (kind === 'thachdau') return open;
  if (kind === 'moctui') return open && distance(s, s.turn, target) <= 1 && foe.hand.length + foe.gear.length > 0;
  if (kind === 'phada') return open && foe.hand.length + foe.gear.length > 0;
  if (kind === 'traigiam') return open && foe.role !== 'canhsat' && !foe.gear.includes('traigiam');
  if (kind === 'ruou') return me.life < me.max && alive(s).length > 2;
  if (card.gear) return target === -1 && (isGun(kind) || !me.gear.includes(kind));
  return target === -1;
}
function canShoot(s: State, target: number) {
  const me = s.players[s.turn]!;
  const foe = s.players[target];
  return target !== s.turn && !!foe && foe.life > 0 && distance(s, s.turn, target) <= reach(me)
    && (!s.shot || me.hero === CUONG || me.gear.includes('lienthanh'));
}

/** `pick`: lá trang bị của đối thủ muốn lấy; bỏ trống thì lấy ngẫu nhiên một lá trên tay. */
export function play(state: State, shuffle: Shuffle, kind: Kind, target = -1, pick?: Kind): State {
  if (!canPlay(state, kind, target)) return state;
  const foeNow = state.players[target];
  if (kind === 'moctui' || kind === 'phada') {
    if (pick ? !foeNow!.gear.includes(pick) : !foeNow!.hand.length) return state;
  }
  const s = edit(state);
  const me = s.players[s.turn]!;
  const others = clockwise(s, s.turn).slice(1);
  me.hand.splice(me.hand.indexOf(kind), 1);
  say(s, tr('{0} dùng {1}{2}', name(s.turn), CARDS[kind].name, target >= 0 ? tr(' vào {0}', name(target)) : ''));
  if (CARDS[kind].gear) {
    if (kind === 'traigiam') s.players[target]!.gear.push(kind);
    else {
      if (isGun(kind)) {
        s.discard.push(...me.gear.filter(isGun));
        me.gear = me.gear.filter((k) => !isGun(k));
      }
      me.gear.push(kind);
    }
    refill(s, shuffle);
    return s;
  }
  s.discard.push(kind);
  const foe = s.players[target];
  if (kind === 'ban' || kind === 'ne') {
    s.shot = true;
    s.pending = { kind: 'ban', by: s.turn, queue: [target], need: me.hero === XA ? 2 : 1 };
    barrel(s, shuffle);
  } else if (kind === 'sungmay') {
    s.pending = { kind: 'ban', by: s.turn, queue: others, need: me.hero === XA ? 2 : 1 };
    barrel(s, shuffle);
  } else if (kind === 'phuckich') s.pending = { kind: 'phuckich', by: s.turn, queue: others, need: 1 };
  else if (kind === 'thachdau') s.pending = { kind: 'thachdau', by: s.turn, queue: [target, s.turn], need: 1 };
  else if (kind === 'chophien') {
    const queue = clockwise(s, s.turn);
    s.shop = queue.map(() => pop(s, shuffle));
    s.pending = { kind: 'chophien', by: s.turn, queue, need: 1 };
  } else if (kind === 'ruou') me.life++;
  else if (kind === 'quan') for (const p of alive(s)) s.players[p]!.life = Math.min(s.players[p]!.max, s.players[p]!.life + 1);
  else if (kind === 'xengua') take(s, s.turn, 2, shuffle);
  else if (kind === 'khobac') take(s, s.turn, 3, shuffle);
  else if (foe) {
    let got: Kind;
    if (pick) got = foe.gear.splice(foe.gear.indexOf(pick), 1)[0]!;
    else got = foe.hand.splice(foe.hand.indexOf(shuffle([...foe.hand])[0]!), 1)[0]!;
    if (kind === 'moctui') me.hand.push(got);
    else s.discard.push(got);
  }
  refill(s, shuffle);
  return s;
}

/** Lá người đang bị hỏi được dùng để đáp lại. */
export function answers(s: State): Kind[] {
  const p = s.pending;
  if (!p) return [];
  const me = s.players[p.queue[0]!]!;
  if (p.kind === 'chophien') return s.shop;
  const want: Kind = p.kind === 'ban' ? 'ne' : 'ban';
  const swap: Kind = want === 'ne' ? 'ban' : 'ne';
  return me.hand.filter((k) => k === want || (me.hero === LE && k === swap));
}

/** Đáp lại bằng lá `kind`, hoặc chịu đòn (null). */
export function respond(state: State, shuffle: Shuffle, kind: Kind | null): State {
  const p0 = state.pending;
  if (state.over || !p0 || (kind !== null && !answers(state).includes(kind))) return state;
  if (p0.kind === 'chophien' && kind === null) return state;
  const s = edit(state);
  const p = s.pending!;
  const who = p.queue[0]!;
  if (p.kind === 'chophien') {
    s.shop.splice(s.shop.indexOf(kind!), 1);
    s.players[who]!.hand.push(kind!);
    advanceQueue(s, shuffle);
  } else if (kind !== null) {
    toss(s, who, kind);
    if (p.kind === 'thachdau') p.queue.push(p.queue.shift()!);
    else if (--p.need === 0) advanceQueue(s, shuffle);
  } else {
    const by = p.kind === 'thachdau' ? p.queue[1]! : p.by;
    if (p.kind === 'thachdau') p.queue = [who];
    damage(s, who, 1, by, shuffle);
    if (s.pending) advanceQueue(s, shuffle);
  }
  if (!s.over) {
    refill(s, shuffle);
    // Người đang đi gục giữa chừng (thua đấu súng) thì tới người kế.
    if (!s.pending && s.players[s.turn]!.life <= 0) advance(s, shuffle);
  }
  return s;
}

/** Kết thúc lượt; `keep` là số lá tối đa được giữ bằng máu, thừa thì truyền lá bỏ vào `drop`. */
export function end(state: State, shuffle: Shuffle, drop: Kind[] = []): State {
  const me = state.players[state.turn]!;
  if (state.over || state.pending || drop.length !== Math.max(0, me.hand.length - me.life)) return state;
  const rest = [...me.hand];
  for (const k of drop) {
    if (!rest.includes(k)) return state;
    rest.splice(rest.indexOf(k), 1);
  }
  const s = edit(state);
  for (const k of drop) toss(s, s.turn, k);
  refill(s, shuffle);
  advance(s, shuffle);
  return s;
}

/** Thầy Lang: bỏ 2 lá hồi 1 máu. */
export function heal(state: State, shuffle: Shuffle, drop: Kind[]): State {
  const me = state.players[state.turn]!;
  if (state.over || state.pending || me.hero !== LANG || me.life >= me.max || drop.length !== 2) return state;
  const rest = [...me.hand];
  for (const k of drop) {
    if (!rest.includes(k)) return state;
    rest.splice(rest.indexOf(k), 1);
  }
  const s = edit(state);
  for (const k of drop) toss(s, s.turn, k);
  s.players[s.turn]!.life++;
  refill(s, shuffle);
  return s;
}

/** Bài người khác và nọc bị che; vai chỉ lộ với cảnh trưởng, người đã gục và khi hết ván. */
export function view(s: State, seat: number | null): State {
  const blank = (list: Kind[]) => list.map(() => 'an' as Kind);
  return {
    ...s, deck: blank(s.deck),
    players: s.players.map((pl, p) => (p === seat || s.over ? pl : {
      ...pl, hand: blank(pl.hand), role: pl.role === 'canhsat' || !pl.life ? pl.role : ('an' as Role),
    })),
  };
}
