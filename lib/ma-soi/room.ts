// Ma sói mỗi người một máy: mỗi ghế chỉ thấy phần của mình và tự làm việc của vai mình.
// Máy chủ phòng (ghế 0) đọc lời gọi và chốt những việc cả làng cùng quyết.
import { turnGame } from '../turn-game.ts';
import * as rules from './rules.ts';
import type { State, Step } from './rules.ts';

/** Phần riêng của một ghế, tính trên bàn đầy đủ rồi mới gửi đi. */
export interface You {
  seat: number;
  acting: boolean; // đang tới lượt đêm của mình
  allowed: number[]; // ghế chạm được
  count: number; // số ghế phải chọn
  marked: number[]; // ghế được tô để nhận mặt
  probed: number | null; // tiên tri, cáo: ghế đã soi
  found: boolean | null; // kết quả soi
  mates: number[]; // bầy sói mình thấy được
  kin: number[]; // chị em, anh em
  lover: number | null;
  idle: boolean; // chỉ máy chủ phòng: lượt này không ai làm được, cần cho qua
}

export type RoomState = State & { probe?: number | null; you?: You };

/** Những ghế được làm lượt đêm này. */
export function actorsOf(s: State, step: Step): number[] {
  const alive = s.alive.flatMap((a, i) => (a ? [i] : []));
  if (step === 'wolves') return alive.filter((i) => s.wolf[i]);
  if (step === 'lovers') return s.lovers ?? [];
  if (step === 'sisters' || step === 'brothers') return alive.filter((i) => s.roles[i] === step);
  if (step === 'infected') return s.tonight.infect && s.tonight.wolf !== null ? [s.tonight.wolf] : [];
  if (step === 'charmed') return alive.filter((i) => s.charmed[i]);
  const seat = rules.holder(s, step);
  return seat < 0 ? [] : [seat];
}

const acts = (s: State, seat: number) => {
  const step = s.steps[0];
  return s.phase === 'night' && !!step && rules.canAct(s, step) && actorsOf(s, step).includes(seat);
};

const RECOGNISE: Step[] = ['lovers', 'sisters', 'brothers', 'infected', 'charmed'];

function you(s: RoomState, seat: number): You {
  const step = s.steps[0];
  const acting = acts(s, seat);
  const role = s.roles[seat];
  const probed = acting && (step === 'seer' || step === 'fox') ? (s.probe ?? null) : null;
  const seen = probed === null ? [] : step === 'seer' ? [probed] : rules.neighbours(s, probed);
  return {
    seat, acting, probed,
    idle: seat === 0 && s.phase === 'night' && !!step && !rules.canAct(s, step),
    allowed: !acting || (step === 'witch' && !s.potions.poison) ? [] : rules.targets(s, step!),
    count: !acting ? 0 : step === 'witch' ? 1 : rules.picks(s, step!),
    marked: acting && RECOGNISE.includes(step!) ? actorsOf(s, step!) : [],
    found: probed === null ? null : seen.some((i) => s.wolf[i]),
    mates: s.wolf[seat] ? s.wolf.flatMap((w, i) => (w ? [i] : [])) : [],
    kin: role === 'sisters' || role === 'brothers' ? s.roles.flatMap((r, i) => (r === role ? [i] : [])) : [],
    lover: s.lovers?.includes(seat) ? s.lovers[s.lovers[0] === seat ? 1 : 0] : null,
  };
}

export function view(s: RoomState, seat: number | null): RoomState {
  const mine = seat === null || !s.roles.length ? undefined : you(s, seat);
  if (s.over || s.phase === 'setup') return { ...s, ...(mine && { you: mine }) };
  const role = seat === null ? undefined : s.roles[seat];
  const step = s.steps[0];
  const acting = !!mine?.acting;
  const shown = (i: number) => i === seat || (!s.alive[i] && s.config.reveal) || (s.idiotShown && s.roles[i] === 'idiot') || !!mine?.kin.includes(i);
  const wolf = !!mine?.mates.length;
  const victim = acting && (step === 'wolves' || step === 'alpha' || step === 'witch' || step === 'infected');
  return {
    ...s,
    roles: s.roles.map((r, i) => (shown(i) ? r : 'villager')),
    spare: acting && step === 'thief' ? s.spare : [],
    wolf: s.wolf.map((w, i) => (wolf || i === seat ? w : false)),
    charmed: s.charmed.map((c, i) => ((role === 'piper' || (seat !== null && s.charmed[seat])) || i === seat ? c : false)),
    lovers: mine && mine.lover !== null ? s.lovers : null,
    model: role === 'wildchild' ? s.model : null,
    potions: role === 'witch' ? s.potions : { heal: false, poison: false },
    tonight: { wolf: victim ? s.tonight.wolf : null, bigbad: null, white: null, guard: null, heal: false, poison: null, infect: false },
    lastGuard: role === 'guard' ? s.lastGuard : null,
    infectUsed: false, elderHit: false, foxLost: false, wolfDied: false, rusty: null,
    log: [], probe: null,
    memory: s.memory?.map((m, i) => (i === seat ? m : null)),
    ...(mine && { you: mine }),
  };
}

export const MaSoiRoom = turnGame<RoomState>('ma-soi', (n) => rules.create(n), {
  deal: (s, random, config: rules.Config) => rules.deal(s, config, random.Shuffle),
  reconfigure: (s) => rules.reconfigure(s),
  /** Xem vai xong; `viewing` đếm số người đã xong, đủ cả làng thì vào đêm. */
  ready: (s: RoomState & { ready?: number[] }, _, seat: number) => {
    const done = s.ready ?? [];
    if (s.phase !== 'deal' || done.includes(seat)) return s;
    return { ...rules.seen(s), ready: [...done, seat] } as RoomState;
  },
  probe: (s, _, seat: number, target: number) => {
    const step = s.steps[0];
    if ((step !== 'seer' && step !== 'fox') || !acts(s, seat) || (s.probe ?? null) !== null || !rules.targets(s, step).includes(target)) return s;
    return { ...s, probe: target };
  },
  act: (s, _, seat: number, args: number[], auto?: boolean) => {
    if (!acts(s, seat)) return s;
    const step = s.steps[0]!;
    // Tiên tri, cáo: phải soi rồi mới xong, soi ai thì chốt người đó.
    // Máy chơi thay soi và chốt một lần (`auto`).
    const probe = s.probe ?? null;
    if (!auto && (step === 'seer' || step === 'fox') && (probe === null ? args.length > 0 : args[0] !== probe)) return s;
    const next: RoomState = rules.act(s, args);
    return next === s ? s : { ...next, probe: null };
  },
  /** Không ai làm được gì ở lượt này: máy chủ phòng cho qua sau một lúc chờ. */
  skipIdle: (s) => (s.phase === 'night' && s.steps[0] && !rules.canAct(s, s.steps[0]) ? rules.act(s, []) : s),
  shoot: (s, _, target: number) => rules.shoot(s, target),
  elect: (s, _, seat: number) => rules.elect(s, seat),
  startVote: (s) => rules.startVote(s),
  vote: (s, _, target: number | null) => rules.vote(s, target),
  sleep: (s) => rules.sleep(s),
}, {
  seated: ['ready', 'probe', 'act'],
  stale: ['ready'], // cả làng bấm "Xong" gần như cùng lúc
  also: { shoot: (s, seat) => s.shooters[0] === seat },
  view,
});
