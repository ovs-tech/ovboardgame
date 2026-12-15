import { tr } from '../i18n';
import { who } from '../names';
// Bom hẹn giờ: rút trúng bom mà không có đồ gỡ thì bị loại. Người sống cuối cùng thắng.
export type Kind = 'bom' | 'go' | 'ep' | 'ne' | 'xin' | 'xao' | 'soi' | 'chan' | 'meo0' | 'meo1' | 'meo2' | 'meo3' | 'meo4';

export const CARDS: Record<Kind, { name: string; icon: string; color: string }> = {
  bom: { name: tr('Bom'), icon: '💣', color: '#e5575b' },
  go: { name: tr('Gỡ bom'), icon: '🧰', color: '#8fd19e' },
  ep: { name: tr('Ép lượt'), icon: '👉', color: '#f2c53d' },
  ne: { name: tr('Né lượt'), icon: '🏃', color: '#9cc7ef' },
  xin: { name: tr('Xin bài'), icon: '🙏', color: '#d9b8e8' },
  xao: { name: tr('Xáo nọc'), icon: '🔀', color: '#d9c7a3' },
  soi: { name: tr('Soi 3 lá'), icon: '🔮', color: '#f3a7c3' },
  chan: { name: tr('Chặn!'), icon: '✋', color: '#ff9f68' },
  meo0: { name: tr('Gà mờ'), icon: '🐔', color: '#fff' },
  meo1: { name: tr('Vịt giời'), icon: '🦆', color: '#fff' },
  meo2: { name: tr('Lợn ỉ'), icon: '🐷', color: '#fff' },
  meo3: { name: tr('Trâu lì'), icon: '🐃', color: '#fff' },
  meo4: { name: tr('Cóc cụ'), icon: '🐸', color: '#fff' },
};

export type State = {
  hands: Kind[][];
  deck: Kind[]; // lá trên cùng ở đầu
  alive: boolean[];
  turn: number;
  owed: number; // số lượt người này còn phải rút
  // Lá vừa đánh, chờ xem có ai chặn.
  pending: { kind: Kind; count: number; target: number; want: Kind | null; nopes: number } | null;
  favor: number | null; // người phải cho một lá
  placing: boolean; // đang giấu bom lại vào nọc
  seen: Kind[] | null; // 3 lá soi được
  log: string;
  winner: number | null;
  over: boolean;
};

type Shuffle = <T>(list: T[]) => T[];
const times = (k: Kind, n: number): Kind[] => Array(n).fill(k);

export function deal(count: number, shuffle: Shuffle): State {
  const base = shuffle<Kind>([
    ...times('ep', 4), ...times('ne', 4), ...times('xin', 4), ...times('xao', 4), ...times('soi', 5), ...times('chan', 5),
    ...(['meo0', 'meo1', 'meo2', 'meo3', 'meo4'] as Kind[]).flatMap((k) => times(k, 4)),
  ]);
  const hands = Array.from({ length: count }, (_, p): Kind[] => [...base.slice(p * 7, p * 7 + 7), 'go']);
  const extra = count === 2 ? 2 : 6 - count;
  return {
    hands,
    deck: shuffle<Kind>([...base.slice(count * 7), ...times('go', extra), ...times('bom', count - 1)]),
    alive: hands.map(() => true),
    turn: 0, owed: 1, pending: null, favor: null, placing: false, seen: null, log: '', winner: null, over: false,
  };
}

const nextAlive = (s: State, from: number) =>
  Array.from({ length: s.hands.length }, (_, i) => (from + 1 + i) % s.hands.length).find((p) => s.alive[p])!;
const without = (hand: Kind[], kind: Kind, n = 1) => {
  const out = [...hand];
  for (let i = 0; i < n; i++) out.splice(out.indexOf(kind), 1);
  return out;
};
const setHand = (s: State, p: number, hand: Kind[]) => s.hands.map((h, i) => (i === p ? hand : h));
const name = (p: number) => `${who(p)}`;
const busy = (s: State) => s.over || !!s.pending || s.favor !== null || s.placing;
const endOne = (s: State): State =>
  s.owed > 1 ? { ...s, owed: s.owed - 1 } : { ...s, owed: 1, turn: nextAlive(s, s.turn) };

/** Đánh 1 lá chức năng, hoặc đôi (rút trộm ngẫu nhiên), ba (đòi đúng lá `want`). */
export function play(s: State, kind: Kind, count = 1, target = -1, want: Kind | null = null): State {
  const hand = s.hands[s.turn]!;
  if (busy(s) || kind === 'bom' || hand.filter((k) => k === kind).length < count) return s;
  const single = count === 1 && ['ep', 'ne', 'xin', 'xao', 'soi'].includes(kind);
  if (!single && count !== 2 && count !== 3) return s;
  const needs = kind === 'xin' || count > 1;
  if (needs && !(target !== s.turn && s.alive[target] && s.hands[target]!.length)) return s;
  if (count === 3 && !(want && CARDS[want] && want !== 'bom')) return s;
  const what = count === 1 ? CARDS[kind].name : `${count} × ${CARDS[kind].name}`;
  return {
    ...s, hands: setHand(s, s.turn, without(hand, kind, count)), seen: null,
    pending: { kind, count, target: needs ? target : -1, want, nopes: 0 },
    log: tr('{0} đánh {1}{2}{3}', name(s.turn), what, needs ? tr(' vào {0}', name(target)) : '', count === 3 ? tr(', đòi {0}', CARDS[want!].name) : ''),
  };
}

/** Bất kỳ ai còn sống có lá Chặn đều chặn được; chặn lên lá Chặn thì lại cho qua. */
export function nope(s: State, seat: number): State {
  const hand = s.hands[seat];
  if (s.over || !s.pending || !s.alive[seat] || !hand?.includes('chan')) return s;
  return {
    ...s, hands: setHand(s, seat, without(hand, 'chan')),
    pending: { ...s.pending, nopes: s.pending.nopes + 1 },
    log: tr('{0} chặn!', name(seat)),
  };
}

export function resolve(s: State, shuffle: Shuffle): State {
  const p = s.pending;
  if (s.over || !p) return s;
  const next: State = { ...s, pending: null };
  if (p.nopes % 2) return { ...next, log: tr('Lá bài bị chặn') };
  if (p.count > 1) {
    const from = s.hands[p.target]!;
    const got = p.count === 2 ? shuffle([...from])[0] : from.includes(p.want!) ? p.want! : undefined;
    if (!got) return { ...next, log: tr('{0} không có lá đó', name(p.target)) };
    const hands = setHand(s, p.target, without(from, got));
    hands[s.turn] = [...hands[s.turn]!, got];
    return { ...next, hands, log: tr('{0} lấy được một lá', name(s.turn)) };
  }
  if (p.kind === 'ne') return endOne(next);
  // Đang bị ép mà ép tiếp thì người sau nhận cả phần còn lại.
  if (p.kind === 'ep') return { ...next, turn: nextAlive(s, s.turn), owed: s.owed > 1 ? s.owed + 2 : 2 };
  if (p.kind === 'xin') return { ...next, favor: p.target };
  if (p.kind === 'xao') return { ...next, deck: shuffle(s.deck) };
  return { ...next, seen: s.deck.slice(0, 3) };
}

export function give(s: State, kind: Kind): State {
  const from = s.favor;
  if (s.over || from === null || !s.hands[from]!.includes(kind)) return s;
  const hands = setHand(s, from, without(s.hands[from]!, kind));
  hands[s.turn] = [...hands[s.turn]!, kind];
  return { ...s, hands, favor: null, log: tr('{0} đã cho một lá', name(from)) };
}

export function draw(s: State): State {
  if (busy(s) || !s.deck.length) return s;
  const [card, ...deck] = s.deck as [Kind, ...Kind[]];
  const next = { ...s, deck, seen: null };
  if (card !== 'bom') return endOne({ ...next, hands: setHand(s, s.turn, [...s.hands[s.turn]!, card]), log: '' });
  if (s.hands[s.turn]!.includes('go')) {
    return { ...next, hands: setHand(s, s.turn, without(s.hands[s.turn]!, 'go')), placing: true, log: tr('{0} rút trúng bom và đang gỡ!', name(s.turn)) };
  }
  const alive = s.alive.map((a, p) => a && p !== s.turn);
  const out = { ...next, alive, hands: setHand(s, s.turn, []), owed: 1, log: tr('💥 {0} nổ tung!', name(s.turn)) };
  if (alive.filter(Boolean).length === 1) return { ...out, over: true, winner: alive.indexOf(true) };
  return { ...out, turn: nextAlive(out, s.turn) };
}

/** Giấu bom vào vị trí `at` (0 là trên cùng). */
export function place(s: State, at: number): State {
  if (s.over || !s.placing || !Number.isInteger(at) || at < 0 || at > s.deck.length) return s;
  const deck = [...s.deck];
  deck.splice(at, 0, 'bom');
  return endOne({ ...s, deck, placing: false, log: tr('Bom đã được giấu lại vào nọc') });
}

/** Bài người khác, nọc và 3 lá soi được bị che ('an' không phải lá nào). */
export function view(s: State, seat: number | null): State {
  if (s.over) return s;
  const blank = (list: Kind[]) => list.map(() => 'an' as Kind);
  return { ...s, deck: blank(s.deck), seen: seat === s.turn ? s.seen : null, hands: s.hands.map((h, p) => (p === seat ? h : blank(h))) };
}
