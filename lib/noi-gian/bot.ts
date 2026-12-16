// Máy chơi nội gián: mỗi ghế máy chỉ dùng phần bàn ghế đó thấy (gián điệp biết nhau, phe ta chỉ biết mình)
// cùng lịch sử phi vụ ai cũng thấy.
import type { Brain } from '../bot.ts';
import { failsNeeded, MAX_REJECTS, spyCount, teamSize, wins, losses, type State } from './rules.ts';

/** Mọi cách chọn `k` người từ `pool`. */
function combos(pool: number[], k: number): number[][] {
  if (k === 0) return [[]];
  return pool.flatMap((p, i) => combos(pool.slice(i + 1), k - 1).map((rest) => [p, ...rest]));
}

/**
 * Xác suất từng người là gián điệp, nhìn từ người `me` (phe ta biết mình sạch; -1: người ngoài cuộc).
 * Xét mọi bộ gián điệp hợp với các phi vụ đã xong: đội có lá Phá thì phải có đủ gián điệp trong đội,
 * và gián điệp hay Phá khi có dịp nên đội thành công mà có gián điệp là chuyện kém khả dĩ hơn.
 */
export function suspicion(s: State, me: number): number[] {
  const n = s.roles.length;
  const k = spyCount(n);
  const out = s.roles.map(() => 0);
  let total = 0;
  for (const set of combos(s.roles.map((_, p) => p).filter((p) => p !== me), k)) {
    let weight = 1;
    for (const m of s.history) {
      const inside = m.team.filter((p) => set.includes(p)).length;
      if (m.fails > inside) { weight = 0; break; }
      weight *= m.fails === 0 ? 0.35 ** inside : 0.6 ** (inside - m.fails);
    }
    if (!weight) continue;
    // Cách bỏ phiếu: gián điệp hay đồng ý đội có đồng bọn, phe ta đồng ý đội trông sạch.
    for (const v of s.voteLog ?? []) {
      const tainted = v.team.some((p) => set.includes(p));
      v.yes.forEach((yes, p) => {
        if (p === me) return;
        const chance = set.includes(p) ? (tainted ? 0.85 : 0.35) : tainted ? 0.5 : 0.75;
        weight *= yes ? chance : 1 - chance;
      });
    }
    total += weight;
    for (const p of set) out[p]! += weight;
  }
  return total ? out.map((v) => v / total) : out.map(() => k / n);
}

const spies = (s: State) => s.roles.flatMap((r, p) => (r === 'gian' ? [p] : []));
const isSpy = (s: State, seat: number) => s.roles[seat] === 'gian';

/** Thứ tự ưu tiên khi đội trưởng chọn người: bản thân, (gián điệp) đồng bọn cần cho phi vụ hai lá Phá, rồi người ít đáng ngờ nhất. */
function wanted(s: State, seat: number): number[] {
  const n = s.roles.length;
  const sus = suspicion(s, isSpy(s, seat) ? -1 : seat);
  const mission = s.history.length;
  const rest = Array.from({ length: n }, (_, i) => (seat + 1 + i) % n).filter((p) => p !== seat);
  const byTrust = (list: number[]) => [...list].sort((a, b) => sus[a]! - sus[b]!);
  if (!isSpy(s, seat)) return [seat, ...byTrust(rest)];
  const mates = byTrust(rest.filter((p) => isSpy(s, p)));
  const loyal = byTrust(rest.filter((p) => !isSpy(s, p)));
  // Cần hai lá Phá thì kéo thêm một đồng bọn; còn lại đi một gián điệp cho đỡ lộ.
  return [seat, ...(failsNeeded(n, mission) > 1 ? mates.slice(0, 1) : []), ...loyal, ...mates];
}

/** Phe ta chỉ cho đội đi khi chắc từng ấy phần là toàn người sạch. */
const CLEAN = 0.3;

function decideVote(s: State, seat: number): boolean {
  const n = s.roles.length;
  const mission = s.history.length;
  const inTeam = s.team.includes(seat);
  const last = s.rejects >= MAX_REJECTS - 1; // bác nữa là gián điệp thắng
  if (!isSpy(s, seat)) {
    if (last || (mission === 0 && s.rejects === 0) || inTeam) return true;
    const sus = suspicion(s, seat);
    const clean = s.team.filter((p) => p !== seat).reduce((x, p) => x * (1 - sus[p]!), 1);
    return clean >= CLEAN;
  }
  if (last) return false;
  const mates = s.team.filter((p) => isSpy(s, p)).length;
  if (mission === 0 && s.rejects === 0) return true;
  if (mates >= failsNeeded(n, mission)) return true;
  // Đội không có đủ gián điệp: nếu phe ta cũng sẽ đồng ý thì theo cho khỏi lộ, trừ khi phe ta sắp thắng.
  if (wins(s) === 2) return false;
  const sus = suspicion(s, -1);
  return s.team.reduce((x, p) => x * (1 - sus[p]!), 1) >= CLEAN && s.rejects < 2;
}

function decidePlay(s: State, seat: number): boolean {
  if (!isSpy(s, seat)) return true;
  const n = s.roles.length;
  const mission = s.history.length;
  const need = failsNeeded(n, mission);
  const inside = s.team.filter((p) => isSpy(s, p));
  if (inside.length < need) return true; // không đủ người để phá, giữ mình
  // Chỉ phá đủ số lá cần thiết, người còn lại nộp Thành công cho khỏi lộ cả hai.
  if (inside.indexOf(seat) >= need) return true;
  // Gần thắng hoặc gần thua thì phá ngay; còn lại đừng phá ngay phi vụ đầu cho khỏi lộ.
  if (wins(s) === 2 || losses(s) === 2) return false;
  return mission === 0;
}

export const brain: Brain<State> = (s, isBot) => {
  if (s.over) return null;
  const seats = s.roles.map((_, p) => p).filter(isBot);
  switch (s.phase) {
    case 'xem': {
      const seat = seats.find((p) => !s.ready[p]);
      return seat === undefined ? null : ['ready', seat];
    }
    case 'chon': {
      if (!isBot(s.turn)) return null;
      const size = teamSize(s.roles.length, s.history.length);
      if (s.team.length === size) return ['propose'];
      const next = wanted(s, s.turn).find((p) => !s.team.includes(p));
      return next === undefined ? null : ['pick', next];
    }
    case 'bau': {
      const seat = seats.find((p) => s.votes[p] === null);
      return seat === undefined ? null : ['vote', seat, decideVote(s, seat)];
    }
    case 'lam': {
      const seat = seats.find((p) => s.team.includes(p) && s.cards[p] === null);
      return seat === undefined ? null : ['play', seat, decidePlay(s, seat)];
    }
  }
};
