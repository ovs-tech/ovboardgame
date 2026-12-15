// Máy chơi ma sói: mỗi ghế máy làm việc của vai mình ban đêm (từ phần bàn ghế đó được thấy) và bắn khi là thợ săn.
// Máy không nói chuyện ban ngày; khi cả làng chỉ tay, `pointing` cho biết máy sẽ chỉ ai để người quản trò tính cùng.
import type { Brain } from '../bot.ts';
import { actorsOf, view, type RoomState } from './room.ts';
import { mustSteal, type Probe, type Step } from './rules.ts';

/** Số giả cố định theo tình huống: cùng một bàn thì máy luôn chọn giống nhau, nên vẽ lại không đổi ý. */
const hash = (...n: number[]) => n.reduce((h, x) => Math.imul(h ^ (x + 0x9e3779b9), 2654435761) >>> 0, 7);
const choose = <T>(list: T[], ...seed: number[]) => (list.length ? list[hash(...seed) % list.length]! : undefined);
const some = <T>(list: T[], count: number, ...seed: number[]) => {
  const rest = [...list];
  const out: T[] = [];
  while (out.length < count && rest.length) out.push(...rest.splice(hash(...seed, out.length) % rest.length, 1));
  return out;
};

/** Điều ghế `seat` biết về từng người đã soi. */
const probes = (k: RoomState, seat: number): Probe[] => k.memory?.[seat] ?? [];

/** Ghế còn sống mà ghế `seat` chắc là sói (đã soi ra, hoặc cùng bầy thì loại). */
const knownWolves = (k: RoomState, seat: number) => probes(k, seat).filter((p) => p.wolf && k.alive[p.seat]).map((p) => p.seat);

/** Việc của một ghế máy ở lượt đêm này: tham số của `act`. */
function nightMove(k: RoomState, seat: number, step: Step): number[] | null {
  const { allowed, count } = k.you!;
  const seed = [k.night, seat, step.length, k.steps.length];
  switch (step) {
    case 'lovers': case 'sisters': case 'brothers': case 'infected': case 'charmed': return []; // chỉ nhận mặt
    case 'thief': return mustSteal(k) ? [0] : [];
    case 'halfwolf': return [hash(...seed) % 2];
    case 'alpha': return hash(...seed) % 2 ? [1] : [];
    case 'cupid': return some(allowed, 2, ...seed);
    case 'wildchild': return some(allowed.filter((t) => t !== seat), 1, ...seed);
    case 'seer': {
      const known = probes(k, seat).map((p) => p.seat);
      const fresh = allowed.filter((t) => t !== seat && !known.includes(t));
      return some(fresh.length ? fresh : allowed, 1, ...seed);
    }
    case 'fox': return some(allowed.filter((t) => t !== seat), 1, ...seed);
    case 'guard': return some(hash(...seed) % 3 ? allowed : allowed.filter((t) => t === seat), 1, ...seed);
    case 'wolves': {
      // Bầy nhắm người chưa lộ vai ưu tiên; không biết gì thì chọn bừa.
      return some(allowed, 1, ...seed);
    }
    case 'bigbad': return some(allowed, 1, ...seed);
    case 'whitewolf': return hash(...seed) % 3 ? [] : some(allowed, 1, ...seed);
    case 'raven': return k.night % 2 ? some(allowed.filter((t) => t !== seat), 1, ...seed) : [];
    case 'piper': return some(allowed, count, ...seed);
    case 'witch': {
      const victim = k.tonight.wolf;
      const heal = k.potions.heal && victim !== null && (k.night === 1 || hash(...seed) % 5 < 3);
      // Không biết ai là sói thì không bỏ độc bừa, trừ khi làng còn ít người.
      const alive = k.alive.flatMap((a, i) => (a && i !== seat ? [i] : []));
      const poison = k.potions.poison && alive.length <= 3 ? choose(alive, ...seed) : undefined;
      return [heal ? 1 : 0, poison ?? -1];
    }
  }
}

export const brain: Brain<RoomState> = (s, isBot) => {
  if (s.over) return null;
  const bots = s.alive.flatMap((_, i) => (isBot(i) ? [i] : []));
  if (s.phase === 'deal') {
    // Một máy: `viewing` là người đang cầm máy. Phòng: `ready` ghi những ghế đã xem xong.
    const done = (s as { ready?: number[] }).ready ?? Array.from({ length: s.viewing }, (_, i) => i);
    const seat = bots.find((i) => !done.includes(i));
    return seat === undefined ? null : ['ready', seat];
  }
  if (s.phase === 'shoot') {
    const seat = s.shooters[0];
    if (seat === undefined || !isBot(seat)) return null;
    const k = view(s, seat);
    const wolves = knownWolves(k, seat);
    const others = s.alive.flatMap((a, i) => (a && i !== seat ? [i] : []));
    return ['shoot', (wolves.length ? choose(wolves, s.night) : choose(others, s.night, seat)) ?? -1];
  }
  if (s.phase !== 'night') return null;
  const step = s.steps[0];
  if (!step) return null;
  // Chỉ máy làm khi mọi người được gọi ở lượt này đều là máy; còn người thì chờ người.
  const actors = actorsOf(s, step);
  if (!actors.length || !actors.every(isBot)) return null;
  const seat = actors[0]!;
  const k = view(s, seat);
  if (!k.you?.acting) return null;
  const args = nightMove(k, seat, step);
  // Tiên tri, cáo: máy soi và chốt cùng một lần.
  return args && ['act', seat, args, true];
};

/** Mỗi ghế máy chỉ ai khi cả làng chỉ tay: [ghế máy, ghế bị chỉ]. */
export function pointing(s: RoomState, isBot: (seat: number) => boolean): [number, number][] {
  const out: [number, number][] = [];
  s.alive.forEach((alive, seat) => {
    if (!alive || !isBot(seat) || (s.idiotShown && s.roles[seat] === 'idiot')) return;
    const k = view(s, seat);
    const wolves = knownWolves(k, seat);
    const mates = k.you?.mates ?? [];
    const lover = k.you?.lover ?? -1;
    const others = s.alive.flatMap((a, i) => (a && i !== seat && !mates.includes(i) && i !== lover ? [i] : []));
    const target = wolves.length ? choose(wolves, s.night, seat) : choose(others, s.night, seat, 7);
    if (target !== undefined) out.push([seat, target]);
  });
  return out;
}
