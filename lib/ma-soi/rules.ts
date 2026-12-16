// Luật ma sói, máy làm quản trò: chia vai, đêm gọi từng vai, ngày tranh luận rồi cả làng bỏ phiếu.
import { tr } from '../i18n';
import { who } from '../names';
import { isWolfCard, ROLE_IDS, ROLES, type Role } from './roles.ts';

export interface Probe {
  seat: number;
  wolf: boolean;
}
export type Phase = 'setup' | 'deal' | 'night' | 'captain' | 'day' | 'vote' | 'shoot' | 'successor' | 'dusk' | 'end';
export type Winner = 'village' | 'wolf' | 'lovers' | 'piper' | 'whitewolf' | 'angel' | 'none';
export type Step =
  | 'thief' | 'cupid' | 'lovers' | 'wildchild' | 'halfwolf' | 'sisters' | 'brothers'
  | 'seer' | 'fox' | 'guard' | 'wolves' | 'alpha' | 'infected' | 'bigbad' | 'whitewolf' | 'witch' | 'raven'
  | 'piper' | 'charmed';
export type Cause = 'wolf' | 'white' | 'poison' | 'rust' | 'love' | 'vote' | 'shot';
export interface Death {
  night: number; // chết ở đêm thứ mấy, hoặc ở ngày liền sau đêm đó
  seat: number;
  cause: Cause;
  wolf: boolean;
}

export interface Config {
  cards: Role[]; // có ăn trộm thì nhiều hơn số người 2 lá
  captain: boolean; // bầu trưởng làng
  reveal: boolean; // lật vai người chết
}
interface Tonight {
  wolf: number | null;
  bigbad: number | null;
  white: number | null;
  guard: number | null;
  heal: boolean;
  poison: number | null;
  infect: boolean;
}

export type State = {
  players: number;
  config: Config;
  phase: Phase;
  roles: Role[];
  spare: Role[];
  wolf: boolean[]; // đang thuộc bầy sói (có thể khác lá bài: bị nguyền, sói lai, đứa trẻ hoang)
  alive: boolean[];
  viewing: number;
  night: number;
  steps: Step[]; // các lượt gọi còn lại trong đêm, đầu mảng là lượt đang gọi
  tonight: Tonight;
  lastGuard: number | null;
  lovers: [number, number] | null;
  charmed: boolean[];
  model: number | null;
  potions: { heal: boolean; poison: boolean };
  infectUsed: boolean;
  elderHit: boolean;
  powerless: boolean;
  foxLost: boolean;
  wolfDied: boolean;
  idiotShown: boolean;
  captain: number | null;
  rusty: number | null; // sói sẽ chết vì kiếm gỉ
  marked: number | null; // bị quạ nguyền
  deaths: number[]; // người vừa bị loại, để thông báo
  notes: string[];
  shooters: number[];
  needSuccessor: boolean;
  next: 'day' | 'dusk'; // đi đâu sau khi xử lý xong người chết
  winner: Winner | null;
  log?: Death[]; // cho biên bản; ván lưu từ bản cũ chưa có
  /** Điều mỗi ghế đã soi được (tiên tri): máy dùng để nhớ, ghế khác không thấy. Ván lưu từ bản cũ chưa có. */
  memory?: (Probe[] | null)[];
  turn: number; // luôn 0: cả làng dùng chung một máy
  over: boolean;
};

export const PLAYERS = [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
export const wolfCount = (players: number) => Math.floor(players / 4);
export const TIE = -2; // vote: làng hòa phiếu

export function defaultConfig(players: number): Config {
  const special: Role[] = ['seer'];
  if (players >= 6) special.push('guard');
  if (players >= 7) special.push('witch');
  if (players >= 8) special.push('hunter');
  if (players >= 10) special.push('cupid');
  const cards: Role[] = [...Array<Role>(wolfCount(players)).fill('wolf'), ...special];
  while (cards.length < players) cards.push('villager');
  return { cards, captain: false, reveal: false };
}

/** Lý do bộ bài chưa chia được, hoặc null nếu ổn. */
export function configError(players: number, cards: Role[]): string | null {
  const count = (role: Role) => cards.filter((c) => c === role).length;
  for (const role of ROLE_IDS) {
    const { max = 1, size = 1, name } = ROLES[role] as { max?: number; size?: number; name: string };
    if (count(role) > max || count(role) % size) return tr('Số lá {0} không hợp lệ.', name);
  }
  const need = players + (count('thief') ? 2 : 0);
  if (cards.length !== need) {
    return cards.length < need ? tr('Còn thiếu {0} lá.', need - cards.length) : tr('Đang dư {0} lá.', cards.length - need);
  }
  const wolves = cards.filter(isWolfCard).length;
  if (!wolves) return tr('Cần ít nhất một lá sói.');
  if (wolves * 2 >= players) return tr('Sói phải ít hơn một nửa số người.');
  return null;
}

const emptyTonight = (): Tonight => ({ wolf: null, bigbad: null, white: null, guard: null, heal: false, poison: null, infect: false });

export function create(players: number): State {
  return {
    players, config: defaultConfig(players), phase: 'setup',
    roles: [], spare: [], wolf: [], alive: [], viewing: 0, night: 0, steps: [], tonight: emptyTonight(),
    lastGuard: null, lovers: null, charmed: [], model: null, potions: { heal: true, poison: true },
    infectUsed: false, elderHit: false, powerless: false, foxLost: false, wolfDied: false, idiotShown: false,
    captain: null, rusty: null, marked: null, deaths: [], notes: [], shooters: [], needSuccessor: false,
    next: 'day', winner: null, log: [], memory: Array<Probe[] | null>(players).fill(null), turn: 0, over: false,
  };
}

// Bản sao bằng JSON: state do boardgame.io đưa vào là proxy, structuredClone không chép được.
const copy = <T>(value: T): T => JSON.parse(JSON.stringify(value));

export function deal(state: State, config: Config, shuffle: <T>(deck: T[]) => T[]): State {
  if ((state.phase !== 'setup' && state.phase !== 'end') || configError(state.players, config.cards)) return state;
  const { players } = state;
  const deck = shuffle(copy(config.cards));
  // Ăn trộm phải nằm trong tay người chơi, không nằm ở hai lá dư.
  const thief = deck.indexOf('thief');
  if (thief >= players) [deck[0], deck[thief]] = [deck[thief]!, deck[0]!];
  const roles = deck.slice(0, players);
  return {
    ...create(players), config: copy(config), phase: 'deal', roles, spare: deck.slice(players),
    wolf: roles.map(isWolfCard), alive: roles.map(() => true), charmed: roles.map(() => false),
  };
}

/** Quay lại màn chọn vai, giữ bộ bài vừa chơi. */
export function reconfigure(state: State): State {
  return state.phase === 'end' || state.phase === 'deal' ? { ...create(state.players), config: copy(state.config) } : state;
}

/** Người đang cầm máy đã xem vai xong; hết người thì vào đêm. */
export function seen(state: State): State {
  if (state.phase !== 'deal') return state;
  const viewing = state.viewing + 1;
  return viewing < state.players ? { ...state, viewing } : startNight({ ...copy(state), viewing });
}

/** Thứ tự gọi trong đêm. Gọi theo bộ bài chứ không theo người còn sống, để không lộ ai đã chết. */
export function nightSteps(cards: Role[], night: number): Step[] {
  const has = (role: Role) => cards.includes(role);
  const first = night === 1;
  const all: [Step, boolean][] = [
    ['thief', first && has('thief')],
    ['cupid', first && has('cupid')],
    ['lovers', first && has('cupid')],
    ['wildchild', first && has('wildchild')],
    ['halfwolf', first && has('halfwolf')],
    ['sisters', first && has('sisters')],
    ['brothers', first && has('brothers')],
    ['seer', has('seer')],
    ['fox', has('fox')],
    ['guard', has('guard')],
    ['wolves', true],
    ['alpha', has('alpha')],
    ['infected', has('alpha')],
    ['bigbad', has('bigbad')],
    ['whitewolf', night % 2 === 0 && has('whitewolf')],
    ['witch', has('witch')],
    ['raven', has('raven')],
    ['piper', has('piper')],
    ['charmed', has('piper')],
  ];
  return all.filter(([, on]) => on).map(([step]) => step);
}

function startNight(s: State): State {
  s.night += 1;
  s.phase = 'night';
  s.tonight = emptyTonight();
  s.steps = nightSteps(s.config.cards, s.night);
  s.deaths = [];
  s.notes = [];
  s.marked = null;
  return s;
}

const living = (s: State) => s.alive.flatMap((a, i) => (a ? [i] : []));
/** Ghế còn sống đang cầm vai này, -1 nếu không có. */
export const holder = (s: State, role: Role) => s.roles.findIndex((r, i) => r === role && s.alive[i]);
/** Người ngồi sát hai bên (chỉ tính người còn sống) cùng chính ghế đó: cho cáo và gấu. */
export function neighbours(s: State, center: number): number[] {
  const all = living(s);
  const at = all.indexOf(center);
  return [...new Set([-1, 0, 1].map((d) => all[(at + d + all.length) % all.length]!))];
}

/** Lượt này có người làm được gì không. Không thì máy gọi rồi tự qua. */
export function canAct(s: State, step: Step): boolean {
  const has = (role: Role) => holder(s, role) >= 0;
  const power = (role: Role) => !s.powerless && has(role);
  switch (step) {
    case 'thief': case 'wildchild': case 'halfwolf': case 'sisters': case 'brothers': return has(step);
    case 'cupid': case 'seer': case 'guard': case 'raven': return power(step);
    case 'lovers': return s.lovers !== null;
    case 'fox': return power('fox') && !s.foxLost;
    case 'witch': return power('witch') && (s.potions.heal || s.potions.poison);
    case 'wolves': return targets(s, 'wolves').length > 0 && living(s).some((i) => s.wolf[i]);
    case 'alpha': return has('alpha') && !s.infectUsed && s.tonight.wolf !== null;
    case 'infected': return s.tonight.infect;
    case 'bigbad': return has('bigbad') && !s.wolfDied && targets(s, 'bigbad').length > 0;
    case 'whitewolf': return has('whitewolf') && targets(s, 'whitewolf').length > 0;
    case 'piper': return has('piper') && !s.wolf[holder(s, 'piper')] && targets(s, 'piper').length > 0;
    case 'charmed': return living(s).some((i) => s.charmed[i]);
  }
}

/** Các ghế được chọn ở một lượt đêm. */
export function targets(s: State, step: Step): number[] {
  const all = living(s);
  switch (step) {
    case 'wildchild': return all.filter((i) => i !== holder(s, 'wildchild'));
    case 'guard': return all.filter((i) => i !== s.lastGuard);
    case 'wolves': return all.filter((i) => !s.wolf[i]);
    case 'bigbad': return all.filter((i) => !s.wolf[i] && i !== s.tonight.wolf);
    case 'whitewolf': return all.filter((i) => s.wolf[i] && i !== holder(s, 'whitewolf'));
    case 'piper': return all.filter((i) => !s.charmed[i] && i !== holder(s, 'piper'));
    case 'cupid': case 'seer': case 'fox': case 'raven': case 'witch': return all;
    default: return [];
  }
}

/** Số ghế phải chọn ở lượt này (0: lượt không chọn ghế). Phù thủy chọn riêng trong tham số. */
export function picks(s: State, step: Step): number {
  if (step === 'cupid') return 2;
  if (step === 'piper') return Math.min(2, targets(s, 'piper').length);
  return ['wildchild', 'seer', 'fox', 'guard', 'wolves', 'bigbad', 'whitewolf', 'raven'].includes(step) ? 1 : 0;
}

/** Được bỏ qua không làm gì. */
export const OPTIONAL: Step[] = ['thief', 'fox', 'guard', 'alpha', 'whitewolf', 'raven', 'lovers', 'sisters', 'brothers', 'infected', 'charmed'];

/** Cả hai lá dư đều là sói thì ăn trộm buộc phải đổi. */
export const mustSteal = (s: State) => s.spare.length === 2 && s.spare.every(isWolfCard);

/**
 * Một lượt đêm. `args`: ghế được chọn; [] là bỏ qua. Riêng ăn trộm: [lá dư 0|1]; sói lai: [0 dân | 1 sói];
 * sói nguyền: [1] là nguyền; phù thủy: [cứu 0|1, ghế bị độc hoặc -1].
 */
export function act(state: State, args: number[]): State {
  const step = state.steps[0];
  if (state.phase !== 'night' || !step) return state;
  if (!canAct(state, step)) return args.length ? state : advance(copy(state));
  if (!args.length) {
    return OPTIONAL.includes(step) && !(step === 'thief' && mustSteal(state)) ? advance(copy(state)) : state;
  }

  const s = copy(state);
  const [a, b] = args as [number, number];
  if (step === 'thief') {
    const card = s.spare[a];
    if (card === undefined) return state;
    const seat = holder(s, 'thief');
    s.roles[seat] = card;
    s.wolf[seat] = isWolfCard(card);
  } else if (step === 'halfwolf') {
    if (a !== 0 && a !== 1) return state;
    s.wolf[holder(s, 'halfwolf')] = a === 1;
  } else if (step === 'alpha') {
    if (a !== 1) return state;
    s.tonight.infect = true;
    s.infectUsed = true;
  } else if (step === 'witch') {
    const heal = a === 1;
    if (heal && (!s.potions.heal || s.tonight.wolf === null)) return state;
    if (b !== -1 && (!s.potions.poison || !s.alive[b])) return state;
    if (heal) { s.tonight.heal = true; s.potions.heal = false; }
    if (b !== -1) { s.tonight.poison = b; s.potions.poison = false; }
  } else {
    const allowed = targets(s, step);
    if (args.length !== picks(s, step) || new Set(args).size !== args.length || !args.every((t) => allowed.includes(t))) return state;
    if (step === 'cupid') s.lovers = [a, b];
    else if (step === 'wildchild') s.model = a;
    else if (step === 'guard') s.tonight.guard = a;
    else if (step === 'wolves') s.tonight.wolf = a;
    else if (step === 'bigbad') s.tonight.bigbad = a;
    else if (step === 'whitewolf') s.tonight.white = a;
    else if (step === 'raven') s.marked = a;
    else if (step === 'piper') for (const t of args) s.charmed[t] = true;
    else if (step === 'fox') s.foxLost = !neighbours(s, a).some((t) => s.wolf[t]);
    else if (step === 'seer') {
      // Tiên tri chỉ xem; máy nhớ lại điều đã soi.
      const seer = holder(s, 'seer');
      const memory = (s.memory ??= s.roles.map(() => null));
      memory[seer] = [...(memory[seer] ?? []), { seat: a, wolf: s.wolf[a]! }];
    }
  }
  return advance(s);
}

function advance(s: State): State {
  s.steps.shift();
  return s.steps.length ? s : dawn(s);
}

function die(s: State, seat: number, cause: Cause) {
  if (!s.alive[seat]) return;
  s.alive[seat] = false;
  s.deaths.push(seat);
  (s.log ??= []).push({ night: s.night, seat, cause, wolf: s.wolf[seat]! });
  const role = s.roles[seat];
  if (s.wolf[seat]) s.wolfDied = true;
  if (role === 'elder' && (cause === 'vote' || cause === 'poison' || cause === 'shot') && !s.powerless) {
    s.powerless = true;
    s.notes.push(tr('Già làng đã mất: dân làng mất hết phép.'));
  }
  if (role === 'hunter' && !s.powerless) s.shooters.push(seat);
  if (role === 'knight' && cause === 'wolf' && !s.powerless) {
    // Sói còn sống gần nhất theo chiều kim đồng hồ.
    for (let d = 1; d < s.players; d++) {
      const i = (seat + d) % s.players;
      if (s.alive[i] && s.wolf[i]) { s.rusty = i; break; }
    }
  }
  if (s.captain === seat) { s.captain = null; s.needSuccessor = true; }
  const child = holder(s, 'wildchild');
  if (s.model === seat && child >= 0) s.wolf[child] = true;
  if (s.lovers?.includes(seat)) die(s, s.lovers[0] === seat ? s.lovers[1] : s.lovers[0], 'love');
}

/** Hết đêm: tính ai chết. */
function dawn(s: State): State {
  const t = s.tonight;
  const dead: [number, Cause][] = [];
  if (s.rusty !== null) dead.push([s.rusty, 'rust']);
  s.rusty = null;
  const bite = (seat: number) => {
    if (s.roles[seat] === 'elder' && !s.elderHit && !s.powerless) s.elderHit = true;
    else dead.push([seat, 'wolf']);
  };
  if (t.wolf !== null && t.wolf !== t.guard) {
    if (t.infect) s.wolf[t.wolf] = true;
    else if (!t.heal) bite(t.wolf);
  }
  if (t.bigbad !== null && t.bigbad !== t.guard) bite(t.bigbad);
  if (t.white !== null) dead.push([t.white, 'white']);
  if (t.poison !== null) dead.push([t.poison, 'poison']);
  s.lastGuard = t.guard;
  for (const [seat, cause] of dead) die(s, seat, cause);

  const tamer = holder(s, 'bear');
  if (tamer >= 0 && !s.powerless && neighbours(s, tamer).some((i) => s.wolf[i])) {
    s.notes.push(tr('Con gấu gầm gừ: có sói ở ngay cạnh người dạy gấu.'));
  }
  if (s.marked !== null && s.alive[s.marked]) s.notes.push(tr('Quạ đã nguyền {0}: thêm 2 phiếu hôm nay.', who(s.marked)));
  s.next = 'day';
  return resume(s);
}

function winnerOf(s: State): Winner | null {
  const all = living(s);
  if (!all.length) return 'none';
  const wolves = all.filter((i) => s.wolf[i]);
  const [a, b] = s.lovers ?? [-1, -1];
  if (all.length === 2 && s.alive[a] && s.alive[b] && s.wolf[a] !== s.wolf[b]) return 'lovers';
  const piper = holder(s, 'piper');
  if (piper >= 0 && !s.wolf[piper] && all.every((i) => i === piper || s.charmed[i])) return 'piper';
  if (all.length === 1 && s.roles[all[0]!] === 'whitewolf') return 'whitewolf';
  if (!wolves.length) return 'village';
  if (wolves.length >= all.length - wolves.length) {
    return wolves.length === 1 && s.roles[wolves[0]!] === 'whitewolf' ? 'whitewolf' : 'wolf';
  }
  return null;
}

const finish = (s: State, winner: Winner): State => ({ ...s, phase: 'end', winner, over: true });

/** Xử lý việc còn treo sau khi có người chết: thợ săn bắn, xét thắng thua, truyền chức trưởng làng. */
function resume(s: State): State {
  if (s.shooters.length) return { ...s, phase: 'shoot' };
  const winner = winnerOf(s);
  if (winner) return finish(s, winner);
  if (s.needSuccessor) return { ...s, phase: 'successor' };
  if (s.next === 'day' && s.config.captain && s.captain === null && s.night === 1) return { ...s, phase: 'captain' };
  return { ...s, phase: s.next };
}

/** Thợ săn bắn; -1 là không bắn. */
export function shoot(state: State, target: number): State {
  if (state.phase !== 'shoot' || (target !== -1 && !state.alive[target])) return state;
  const s = copy(state);
  s.shooters.shift();
  if (target !== -1) die(s, target, 'shot');
  return resume(s);
}

/** Bầu trưởng làng, hoặc trưởng làng chết chỉ người kế vị. */
export function elect(state: State, seat: number): State {
  if ((state.phase !== 'captain' && state.phase !== 'successor') || !state.alive[seat]) return state;
  const s = { ...copy(state), captain: seat };
  if (state.phase === 'captain') return { ...s, phase: 'day' };
  s.needSuccessor = false;
  return resume(s);
}

export function startVote(state: State): State {
  return state.phase === 'day' ? { ...state, phase: 'vote' } : state;
}

/** `target`: ghế bị loại, null là không loại ai, TIE là hòa phiếu. */
export function vote(state: State, target: number | null): State {
  if (state.phase !== 'vote' || (target !== null && target !== TIE && !state.alive[target])) return state;
  const s = copy(state);
  s.deaths = [];
  s.notes = [];
  s.marked = null;
  s.next = 'dusk';
  if (target === TIE) {
    const goat = holder(s, 'scapegoat');
    if (goat >= 0 && !s.powerless) die(s, goat, 'vote');
  } else if (target !== null) {
    const role = s.roles[target];
    if (role === 'idiot' && !s.idiotShown && !s.powerless) {
      s.idiotShown = true;
      s.notes.push(tr('{0} là thằng ngốc: sống tiếp nhưng không được bỏ phiếu nữa.', who(target)));
    } else {
      die(s, target, 'vote');
      if (role === 'angel' && s.night === 1) return finish(s, 'angel');
    }
  }
  return resume(s);
}

/** Sau khi báo kết quả bỏ phiếu thì vào đêm. */
export function sleep(state: State): State {
  return state.phase === 'dusk' ? startNight(copy(state)) : state;
}
