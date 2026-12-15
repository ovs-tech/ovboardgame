// Trừ yêu: cả đội cùng đi qua bốn vùng, đánh quái, phá ba ải gác rồi hạ trùm. Cùng thắng cùng thua.
import { tr } from '../i18n';
import { BOSSES, HEROES, ITEMS, PACKS, REGIONS, type Card, type Effect, type Monster } from './data.ts';

export const HP = 10;
export const REVIVE_HP = 5;
export const BUY = 3;
export const LEVEL = 5;
/** Ô đường chính mỗi vùng là 0..3, ô 4 là ải gác (vùng cuối: trùm). */
export const GATE = 4;
/** Sau lá chuyện ở các ô này có lối rẽ sang đánh quái. */
export const SIDE = [1, 3];

export interface Gear { id: number; used: boolean }
export interface Player {
  hero: number; // -1 khi chưa chọn
  style: number;
  special: number;
  hp: number;
  gold: number;
  level: 1 | 2;
  items: Gear[];
  spent: boolean; // đã dùng sở trường ở vùng này
  dead: boolean; // gục hẳn: hết máu mà cả đội không còn vàng
  pack: string;
}

export interface Fight {
  monster: Monster;
  where: 'side' | 'gate' | 'boss';
  hp: number;
  who: number[]; // còn đứng trong trận, theo thứ tự ghế
  joined: number; // số người lúc vào trận
  initiative: (number | null)[]; // theo ghế
  attacker: number;
  pick: number | null; // đòn đã xướng, chờ đổ
  ready: number | null; // bảo vật cầm sẵn (vị trí trong tay)
  stun: number; // số lần phản đòn quái còn bị mất
}

export type Phase = 'boss' | 'hero' | 'story' | 'path' | 'first' | 'attack' | 'counter' | 'result' | 'end';

export type State = {
  phase: Phase;
  players: Player[];
  boss: number;
  order: number[]; // thứ tự bốn vùng, vùng cuối là của trùm
  region: number;
  space: number;
  teller: number; // người kể chuyện, đổi mỗi ô
  card: Card | null;
  rolls: (number | null)[]; // số d20 từng người đổ cho lá chuyện
  fight: Fight | null;
  paths: (boolean | null)[]; // true: rẽ sang ô quái
  result: string[];
  decks: number[][]; // lá chuyện còn lại của từng vùng
  beasts: number[][]; // quái còn lại của từng vùng
  pool: number[]; // bảo vật chưa ai có
  offer: { seat: number; cards: number[] } | null;
  dice: { sides: number; value: number; by: number; seq: number } | null;
  log: string;
  win: boolean;
  turn: number;
  over: boolean;
};

export type Shuffle = <T>(list: T[]) => T[];

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export const roll = (shuffle: Shuffle, sides: number) => shuffle(range(sides))[0]! + 1;

export function deal(count: number, shuffle: Shuffle): State {
  const packs = shuffle(PACKS);
  return {
    phase: 'boss',
    players: range(count).map((p) => ({ hero: -1, style: 0, special: 0, hp: HP, gold: 0, level: 1, items: [], spent: false, dead: false, pack: packs[p]! })),
    boss: 0, order: [], region: 0, space: 0, teller: 0, card: null, rolls: [], fight: null, paths: [], result: [],
    decks: REGIONS.map((r) => shuffle(range(r.cards.length))),
    beasts: REGIONS.map((r) => shuffle(range(r.monsters.length))),
    pool: shuffle(range(ITEMS.length)), offer: null, dice: null, log: '', win: false, turn: 0, over: false,
  };
}

export const hero = (p: Player) => HEROES[p.hero]!;
export const attacksOf = (p: Player) => hero(p).styles[p.style]!.attacks;
export const specialOf = (p: Player) => hero(p).specials[p.special]!;
export const bossOf = (s: State) => BOSSES[s.boss]!;
export const regionOf = (s: State) => REGIONS[s.order[s.region] ?? 0]!;
export const fighting = (s: State) => s.phase === 'first' || s.phase === 'attack' || s.phase === 'counter';
/** Người còn chơi được. */
export const alive = (s: State) => s.players.flatMap((p, i) => (p.dead ? [] : [i]));

const nextSeat = (s: State, from: number, among: number[]) => {
  const n = s.players.length;
  return range(n).map((i) => (from + 1 + i) % n).find((p) => among.includes(p))!;
};
const patch = (s: State, seat: number, change: Partial<Player>): State =>
  ({ ...s, players: s.players.map((p, i) => (i === seat ? { ...p, ...change } : p)) });
const heal = (s: State, seat: number, amount: number) =>
  patch(s, seat, { hp: Math.min(HP, Math.max(0, s.players[seat]!.hp + amount)) });
const name = (s: State, seat: number) => hero(s.players[seat]!).name;

/** Bảo vật trên cùng cho người đang có ít đồ nhất trong nhóm. */
function loot(s: State, among: number[]): State {
  if (!s.pool.length || !among.length) return s;
  const [id, ...pool] = s.pool;
  const seat = among.reduce((a, b) => (s.players[b]!.items.length < s.players[a]!.items.length ? b : a));
  const next = patch(s, seat, { items: [...s.players[seat]!.items, { id: id!, used: false }] });
  return { ...next, pool, result: [...next.result, tr('{0} nhặt được {1}.', name(s, seat), ITEMS[id!]!.name)] };
}

function end(s: State, win: boolean, line: string): State {
  return { ...s, phase: 'end', over: true, win, offer: null, result: [...s.result, line], log: line };
}

/** Ai hết máu thì đổi hết vàng lấy 5 máu; không có vàng thì người giàu nhất cho 1 vàng; cả đội hết vàng thì gục hẳn. */
function revive(s: State): State {
  let next = s;
  for (const [seat, p] of s.players.entries()) {
    if (p.hp > 0 || p.dead) continue;
    const rich = next.players
      .flatMap((q, i) => (i !== seat && !q.dead && q.gold > 0 ? [i] : []))
      .sort((a, b) => next.players[b]!.gold - next.players[a]!.gold)[0];
    let line: string;
    if (next.players[seat]!.gold > 0) {
      next = patch(next, seat, { gold: 0, hp: REVIVE_HP });
      line = tr('{0} dốc hết vàng mua lại mạng.', name(s, seat));
    } else if (rich !== undefined) {
      next = patch(patch(next, rich, { gold: next.players[rich]!.gold - 1 }), seat, { hp: REVIVE_HP });
      line = tr('{0} cho 1 vàng cứu {1}.', name(s, rich), name(s, seat));
    } else {
      next = patch(next, seat, { dead: true });
      line = tr('{0} gục hẳn.', name(s, seat));
    }
    next = { ...next, result: [...next.result, line] };
  }
  return alive(next).length ? next : end(next, false, tr('Cả đội gục ngã. Yêu quái thắng.'));
}

/** Tới một ô: người kể đổi sang người bên cạnh rồi mở lá. */
function enter(s: State, shuffle: Shuffle): State {
  const teller = (s.teller + 1) % s.players.length;
  let next: State = { ...s, teller, card: null, fight: null, rolls: [], paths: [], result: [], turn: teller };
  if (s.space === GATE) {
    const boss = bossOf(s);
    if (s.region === 3) return startFight(next, boss, 'boss', alive(next));
    const gate = boss.gates[s.region]!;
    if ('hp' in gate) return startFight(next, gate, 'gate', alive(next));
    return openCard(next, gate);
  }
  const at = s.order[s.region]!;
  let deck = next.decks[at]!;
  if (!deck.length) deck = shuffle(range(REGIONS[at]!.cards.length));
  next = { ...next, decks: next.decks.map((d, i) => (i === at ? deck.slice(1) : d)) };
  return openCard(next, REGIONS[at]!.cards[deck[0]!]!);
}

function openCard(s: State, card: Card): State {
  const turn = card.kind === 'dm' ? s.teller : nextSeat(s, s.teller, alive(s));
  return { ...s, phase: 'story', card, rolls: s.players.map(() => null), turn, log: `${card.title}: ${card.story}` };
}

/** Rời ô hiện tại. Sang vùng mới thì sở trường và bảo vật dùng lại được. */
function advance(s: State, shuffle: Shuffle): State {
  if (s.space < GATE) return enter({ ...s, space: s.space + 1 }, shuffle);
  return enter({
    ...s, space: 0, region: s.region + 1,
    players: s.players.map((p) => ({ ...p, spent: false, items: p.items.map((g) => ({ ...g, used: false })) })),
  }, shuffle);
}

// --- Chọn trùm và nhân vật ---

export function chooseBoss(s: State, shuffle: Shuffle, index: number): State {
  const boss = BOSSES[index];
  if (s.phase !== 'boss' || !boss) return s;
  const order = [...shuffle(range(REGIONS.length).filter((r) => r !== boss.region)), boss.region];
  return { ...s, phase: 'hero', boss: index, order, turn: 0, log: boss.intro };
}

export function canTake(s: State, index: number): boolean {
  return !!HEROES[index] && !s.players.some((p) => p.hero === index);
}

export function pickHero(s: State, shuffle: Shuffle, index: number, style: number, special: number): State {
  if (s.phase !== 'hero' || !canTake(s, index) || !HEROES[index]!.styles[style] || !HEROES[index]!.specials[special]) return s;
  const next = patch(s, s.turn, { hero: index, style, special });
  if (s.turn + 1 < s.players.length) return { ...next, turn: s.turn + 1 };
  // Người kể đầu tiên là ghế 0.
  return enter({ ...next, teller: s.players.length - 1 }, shuffle);
}

// --- Chuyện dọc đường ---

function apply(s: State, seats: number[], effect: Effect): State {
  let next = s;
  for (const seat of seats) {
    if (effect.hp) next = heal(next, seat, effect.hp);
    if (effect.gold) next = patch(next, seat, { gold: Math.max(0, next.players[seat]!.gold + effect.gold) });
  }
  return effect.item ? loot(next, seats) : next;
}

function outcome(s: State, seats: number[], text: string, effect: Effect): State {
  const next = revive(apply({ ...s, result: [...s.result, text] }, seats, effect));
  return next.over ? next : { ...next, phase: 'result', turn: next.teller, log: text };
}

export function choose(s: State, shuffle: Shuffle, index: number): State {
  if (s.phase === 'boss') return chooseBoss(s, shuffle, index);
  if (s.phase !== 'story' || s.card?.kind !== 'choice') return s;
  const option = s.card.options[index];
  return option ? outcome(s, alive(s), option.text, option.effect) : s;
}

function rollStory(s: State, shuffle: Shuffle): State {
  const card = s.card!;
  if (card.kind === 'dm') {
    const value = roll(shuffle, 10);
    const band = card.bands.find((b) => value <= b.upTo)!;
    return outcome(dice(s, 10, value), alive(s), band.text, band.effect);
  }
  if (card.kind !== 'each') return s;
  const seat = s.turn;
  const value = roll(shuffle, 20);
  const [text, effect] = value >= card.need ? card.ok : card.fail;
  const rolls = s.rolls.map((r, i) => (i === seat ? value : r));
  const next = apply({ ...dice(s, 20, value), rolls, result: [...s.result, tr('{0} đổ {1}: {2}', name(s, seat), value, text)] }, [seat], effect);
  const left = alive(next).filter((p) => rolls[p] === null);
  if (left.length) return { ...next, turn: nextSeat(next, seat, left), log: next.result.at(-1)! };
  const done = revive(next);
  return done.over ? done : { ...done, phase: 'result', turn: done.teller, log: next.result.at(-1)! };
}

const dice = (s: State, sides: number, value: number): State =>
  ({ ...s, dice: { sides, value, by: s.turn, seq: (s.dice?.seq ?? 0) + 1 } });

// --- Lối rẽ ---

/** Người kể bấm đi tiếp sau khi đọc xong kết cục. */
export function proceed(s: State, shuffle: Shuffle): State {
  if (s.phase !== 'result') return s;
  if (s.fight?.where !== 'side' && s.card && SIDE.includes(s.space)) {
    return { ...s, phase: 'path', paths: s.players.map(() => null), result: [] };
  }
  return advance(s, shuffle);
}

/** Mỗi người tự quyết: theo đường chính hay rẽ sang đánh quái. */
export function go(s: State, shuffle: Shuffle, seat: number, detour: boolean): State {
  if (s.phase !== 'path' || s.players[seat]?.dead !== false || s.paths[seat] !== null || typeof detour !== 'boolean') return s;
  const paths = s.paths.map((p, i) => (i === seat ? detour : p));
  const next = { ...s, paths };
  if (alive(s).some((p) => paths[p] === null)) return next;
  const who = alive(s).filter((p) => paths[p]);
  if (!who.length) return advance(next, shuffle);
  const at = s.order[s.region]!;
  let beasts = s.beasts[at]!;
  if (!beasts.length) beasts = shuffle(range(REGIONS[at]!.monsters.length));
  // Người kể là người không ở ô quái, nếu có.
  const rest = alive(s).filter((p) => !who.includes(p));
  const teller = !rest.length || rest.includes(s.teller) ? s.teller : nextSeat(s, s.teller, rest);
  return startFight(
    { ...next, teller, card: null, beasts: s.beasts.map((d, i) => (i === at ? beasts.slice(1) : d)) },
    REGIONS[at]!.monsters[beasts[0]!]!, 'side', who,
  );
}

// --- Đánh nhau ---

/** Đội đông thì ải gác và trùm dai hơn. */
export const extraHp = (where: Fight['where'], heroes: number) =>
  (where === 'boss' ? 8 * (heroes - 1) : where === 'gate' ? 4 * heroes - 5 : 0);

function startFight(s: State, monster: Monster, where: Fight['where'], who: number[]): State {
  const first = nextSeat(s, s.teller, who);
  const fight: Fight = {
    monster, where, hp: monster.hp + extraHp(where, who.length), who, joined: who.length, initiative: s.players.map(() => null),
    attacker: first, pick: null, ready: null, stun: 0,
  };
  return { ...s, fight, card: null, result: [], phase: who.length > 1 ? 'first' : 'attack', turn: first, log: `${monster.name}: ${monster.story}` };
}

/** Lượt người đánh kế tiếp theo chiều kim đồng hồ. */
function pass(s: State): State {
  const f = s.fight!;
  const attacker = nextSeat(s, f.attacker, f.who);
  return { ...s, phase: 'attack', turn: attacker, fight: { ...f, attacker, pick: null, ready: null } };
}

function won(s: State): State {
  const f = s.fight!;
  const m = f.monster;
  if (f.where === 'boss') return end(s, true, m.win);
  let next: State = { ...s, result: [...s.result, m.win] };
  for (const seat of f.who) next = patch(next, seat, { gold: next.players[seat]!.gold + m.gold });
  if (m.gold) next = { ...next, result: [...next.result, tr('Mỗi người trong trận được {0} vàng.', m.gold)] };
  if (m.item) next = loot(next, f.who);
  next = revive(next);
  return next.over ? next : { ...next, phase: 'result', turn: next.teller, log: m.win };
}

/** Quái mất máu; hết máu thì xong trận, còn mà không choáng thì tới lượt nó phản đòn. */
function strike(s: State, damage: number, line: string): State {
  const f = s.fight!;
  const hp = Math.max(0, f.hp - damage);
  const next: State = { ...s, fight: { ...f, hp }, result: [line], log: line };
  if (!hp) return won({ ...next, result: [line] });
  if (next.fight!.stun > 0) return pass({ ...next, fight: { ...next.fight!, stun: next.fight!.stun - 1 } });
  return { ...next, phase: 'counter', turn: s.teller };
}

export function declare(s: State, index: number): State {
  if (s.phase !== 'attack' || !attacksOf(s.players[s.turn]!)[index]) return s;
  return { ...s, fight: { ...s.fight!, pick: index } };
}

/** Cầm sẵn một bảo vật cho lượt này; bấm lại thì cất. Chỉ lật úp khi thật sự có tác dụng. */
export function ready(s: State, seat: number, index: number): State {
  const gear = s.players[seat]?.items[index];
  if (s.phase !== 'attack' || seat !== s.fight!.attacker || !gear || gear.used) return s;
  return { ...s, fight: { ...s.fight!, ready: s.fight!.ready === index ? null : index } };
}

const useGear = (s: State, seat: number, index: number) =>
  patch(s, seat, { items: s.players[seat]!.items.map((g, i) => (i === index ? { ...g, used: true } : g)) });

/** Số máu quái mất theo đòn và số đổ, chưa tính bảo vật. */
export function damageOf(p: Player, monster: Monster, index: number, value: number): { damage: number; stun: boolean; gold: number } {
  const a = attacksOf(p)[index]!;
  const bonus = p.level - 1;
  let damage = 0, stun = false, gold = 0;
  if (a.creative) {
    if (value >= 20) { damage = 3; stun = true; } else if (value >= 14) damage = 2; else if (value >= a.need) damage = 1;
    if (value === 19) gold = 1;
  } else if (value >= a.need - bonus) {
    damage = a.dmg;
    stun = !!a.stun;
  }
  if (!damage) return { damage, stun, gold };
  damage += bonus + (value === 20 ? 1 : 0) + (monster.weak === a.kind ? 1 : 0) - (monster.tough === a.kind ? 1 : 0);
  return { damage: Math.max(1, damage), stun, gold };
}

function rollAttack(s: State, shuffle: Shuffle): State {
  const f = s.fight!;
  if (f.pick === null) return s;
  const seat = s.turn;
  const p = s.players[seat]!;
  const value = roll(shuffle, 20);
  const { damage, stun, gold } = damageOf(p, f.monster, f.pick, value);
  let next = dice(s, 20, value);
  let total = damage;
  const gear = f.ready === null ? null : p.items[f.ready]!;
  if (damage && gear && ITEMS[gear.id]!.dmg) {
    total += ITEMS[gear.id]!.dmg!;
    next = useGear(next, seat, f.ready!);
  }
  if (gold) next = patch(next, seat, { gold: next.players[seat]!.gold + gold });
  if (stun) next = { ...next, fight: { ...next.fight!, stun: next.fight!.stun + 1 } };
  const attack = attacksOf(p)[f.pick]!.name;
  return strike(next, total, total
    ? tr('{0} đổ {1}, {2}: {3} mất {4} máu{5}.', name(s, seat), value, attack, f.monster.name, total, stun ? tr(' và choáng') : '')
    : tr('{0} đổ {1}, {2} trượt.', name(s, seat), value, attack));
}

/** Sở trường thay cho đòn đánh, mỗi vùng một lần. */
export function special(s: State): State {
  if (s.phase !== 'attack' || s.players[s.turn]!.spent) return s;
  const seat = s.turn;
  const sp = specialOf(s.players[seat]!);
  let next = patch(s, seat, { spent: true, gold: s.players[seat]!.gold + (sp.gold ?? 0) });
  const who = s.fight!.who;
  if (sp.healAll) for (const p of alive(next)) if (next.players[p]!.hp > 0) next = heal(next, p, sp.healAll);
  if (sp.healOne) {
    const weakest = who.reduce((a, b) => (next.players[b]!.hp < next.players[a]!.hp ? b : a));
    next = heal(next, weakest, sp.healOne);
  }
  next = { ...next, fight: { ...next.fight!, stun: next.fight!.stun + (sp.stun ?? 0) } };
  return strike(next, sp.dmg ?? 0, tr('{0} dùng {1}.', name(s, seat), sp.name));
}

function rollCounter(s: State, shuffle: Shuffle): State {
  const f = s.fight!;
  const seat = f.attacker;
  const value = roll(shuffle, 10);
  const blow = f.monster.hits.find((h) => value <= h.upTo)!;
  let next = dice(s, 10, value);
  let damage = blow.dmg;
  const gear = f.ready === null ? null : next.players[seat]!.items[f.ready]!;
  if (damage && gear && !gear.used && ITEMS[gear.id]!.block) {
    next = useGear(next, seat, f.ready!);
    damage = 0;
  }
  next = heal(next, seat, -damage);
  const line = !blow.dmg ? tr('{0} đổ {1}: đánh hụt {2}.', f.monster.name, value, name(s, seat))
    : !damage ? tr('{0} chặn được đòn {1}.', name(s, seat), blow.name)
    : tr('{0} đổ {1}, {2}: {3} mất {4} máu.', f.monster.name, value, blow.name, name(s, seat), damage);
  next = { ...next, result: [...next.result, line], log: line };
  if (next.players[seat]!.hp > 0) return pass(next);
  // Gục giữa trận thì đứng ngoài tới hết trận.
  const who = f.who.filter((p) => p !== seat);
  next = { ...next, fight: { ...next.fight!, who }, result: [...next.result, tr('{0} gục, đứng ngoài trận này.', name(s, seat))] };
  if (who.length) return pass(next);
  if (f.where !== 'side') return end(next, false, tr('{0} quật ngã cả đội. Yêu quái thắng.', f.monster.name));
  next = revive({ ...next, result: [...next.result, tr('{0} bỏ đi.', f.monster.name)] });
  return next.over ? next : { ...next, phase: 'result', turn: next.teller };
}

/** Nút đổ xúc xắc: ai đang phải đổ thì đổ, loại xúc xắc theo giai đoạn. */
export function throwDie(s: State, shuffle: Shuffle): State {
  if (s.over) return s;
  if (s.phase === 'story') return rollStory(s, shuffle);
  if (s.phase === 'attack') return rollAttack(s, shuffle);
  if (s.phase === 'counter') return rollCounter(s, shuffle);
  if (s.phase !== 'first') return s;
  const f = s.fight!;
  const value = roll(shuffle, 20);
  const initiative = f.initiative.map((v, i) => (i === s.turn ? value : v));
  const next = { ...dice(s, 20, value), fight: { ...f, initiative } };
  const left = f.who.filter((p) => initiative[p] === null);
  if (left.length) return { ...next, turn: nextSeat(s, s.turn, left) };
  const attacker = f.who.reduce((a, b) => (initiative[b]! > initiative[a]! ? b : a));
  return { ...next, phase: 'attack', turn: attacker, fight: { ...next.fight, attacker }, log: tr('{0} ra tay trước.', name(s, attacker)) };
}

// --- Vàng và bảo vật: cho nhau lúc nào cũng được, mua và lên cấp thì không được giữa trận ---

export const canGive = (s: State, seat: number) =>
  !s.over && s.phase !== 'boss' && s.phase !== 'hero' && s.players[seat]?.dead === false;
export const canTrade = (s: State, seat: number) => canGive(s, seat) && !fighting(s);

export function buy(s: State, seat: number): State {
  if (!canTrade(s, seat) || s.offer || s.players[seat]!.gold < BUY || !s.pool.length) return s;
  const next = patch(s, seat, { gold: s.players[seat]!.gold - BUY });
  return { ...next, pool: s.pool.slice(3), offer: { seat, cards: s.pool.slice(0, 3) }, log: tr('{0} đi mua bảo vật.', name(s, seat)) };
}

export function take(s: State, shuffle: Shuffle, seat: number, index: number): State {
  if (s.offer?.seat !== seat || s.offer.cards[index] === undefined) return s;
  const id = s.offer.cards[index]!;
  const next = patch(s, seat, { items: [...s.players[seat]!.items, { id, used: false }] });
  return { ...next, offer: null, pool: shuffle([...s.pool, ...s.offer.cards.filter((c) => c !== id)]), log: `${name(s, seat)} mua ${ITEMS[id]!.name}.` };
}

export function levelUp(s: State, seat: number): State {
  const p = s.players[seat];
  if (!p || !canTrade(s, seat) || p.level !== 1 || p.gold < LEVEL) return s;
  return { ...patch(s, seat, { gold: p.gold - LEVEL, level: 2, hp: HP }), log: tr('{0} lên cấp 2.', name(s, seat)) };
}

export function giveGold(s: State, seat: number, to: number): State {
  if (!canGive(s, seat) || !canGive(s, to) || seat === to || s.players[seat]!.gold < 1) return s;
  const next = patch(s, seat, { gold: s.players[seat]!.gold - 1 });
  return { ...patch(next, to, { gold: next.players[to]!.gold + 1 }), log: tr('{0} cho {1} 1 vàng.', name(s, seat), name(s, to)) };
}

export function giveItem(s: State, seat: number, index: number, to: number): State {
  const gear = s.players[seat]?.items[index];
  if (!gear || !canGive(s, seat) || !canGive(s, to) || seat === to) return s;
  let next = patch(s, seat, { items: s.players[seat]!.items.filter((_, i) => i !== index) });
  // Người đang đánh đưa đồ đi thì vị trí trong tay đổi, phải cầm lại.
  if (next.fight?.attacker === seat) next = { ...next, fight: { ...next.fight, ready: null } };
  return { ...patch(next, to, { items: [...next.players[to]!.items, gear] }), log: tr('{0} đưa {1} cho {2}.', name(s, seat), ITEMS[gear.id]!.name, name(s, to)) };
}

/** Che thứ tự các xấp bài. Bàn còn lại ai cũng thấy. */
export const view = (s: State): State => ({
  ...s,
  decks: s.decks.map((d) => d.map(() => -1)),
  beasts: s.beasts.map((d) => d.map(() => -1)),
  pool: s.pool.map(() => -1),
});
