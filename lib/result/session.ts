// Sổ điểm của một lượt chơi: gộp các ván liên tiếp ở cùng một bàn, chỉ lưu trong máy này.
import { points as islandPoints } from '../dao-hoang/rules.ts';
import { tr } from '../i18n/index.ts';
import { score as choNoi } from '../cho-noi/rules.ts';
import { score } from '../ky-quan/rules.ts';
import { score as duoScore } from '../song-thanh/rules.ts';
import { points as langNgheVp } from '../lang-nghe/rules.ts';
import { named, who } from '../names.ts';
import { resultOf } from './result.ts';

export interface Round {
  /** Tên theo ghế lúc ván xong (ra khỏi phòng thì tên không còn). */
  names: string[];
  winners: number[];
  /** Phe thắng, khi thắng thua theo phe. */
  team?: string;
  /** Cả bàn cùng thua (game hợp tác). */
  lost?: boolean;
  /** Điểm theo ghế; null khi game không tính điểm. */
  points: number[] | null;
}

type Any = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

/** Game bài chia ván mới mà vẫn giữ điểm (`again`): điểm trong state đã là tổng. */
export const CARRY = ['bai-cao', 'cat-te', 'lieng', 'mau-binh', 'phom', 'xi-lat', 'xi-to'];

/** Tên phe thắng của ma sói; hoà thì không có. */
export const maSoiTeam = (winner: string): string | undefined => ({
  village: tr('Dân làng'),
  wolf: tr('Phe sói'),
  lovers: tr('Cặp đôi'),
  piper: tr('Người thổi sáo'),
  whitewolf: tr('Sói trắng'),
  angel: tr('Thiên thần'),
} as Record<string, string>)[winner];

export function pointsOf(slug: string, s: Any, count: number): number[] | null {
  const each = (of: (p: number) => number) => Array.from({ length: count }, (_, p) => of(p));
  switch (slug) {
    case 'lap-ban': return each((p) => s.players[p].stars.length);
    case 'dao-hoang': return each((p) => islandPoints(s as Parameters<typeof islandPoints>[0], p, true));
    case 'ky-quan': return each((p) => score(s as Parameters<typeof score>[0], p).total);
    case 'song-thanh': return each((p) => duoScore(s as Parameters<typeof duoScore>[0], p).total);
    case 'cho-noi': return each((p) => choNoi(s as Parameters<typeof choNoi>[0], p).total);
    case 'lang-nghe': return each((p) => langNgheVp(s as Parameters<typeof langNgheVp>[0], p));
    case 'lat-gach': return each((p) => s.boards[p].score);
    case 'tho-ngoc': return each((p) => s.players[p].points);
    case 'o-an-quan': return each((p) => s.score[p]);
    case 'pho-cho': return each((p) => s.coins[p]);
    default: return Array.isArray(s.scores) ? each((p) => s.scores[p]) : null;
  }
}

/** Ghi lại một ván vừa xong. null khi chưa xong, hoặc game tự ghi (cá ngựa). `count`: số ghế. */
export function roundOf(slug: string, s: Any, count: number): Round | null {
  if (!s.over) return null;
  const seats = Array.from({ length: count }, (_, p) => p);
  // Mật danh: ghế là máy, không phải người, nên không ghi tên từng ghế.
  const names = slug === 'mat-danh' ? [] : seats.map(who);
  if (slug === 'ma-soi') return { names, winners: [], team: maSoiTeam(s.winner), points: null };
  const result = resultOf(slug, s, count);
  if (!result) return null;
  // Nội gián thắng theo phe, nhưng vai lộ hết rồi nên biết được ghế nào thắng.
  const winners = slug === 'noi-gian' ? seats.filter((p) => (s.roles[p] === 'gian') === (s.winner !== 'ta')) : result.winners;
  return {
    names, winners,
    ...(result.team && { team: result.team }),
    ...(!winners.length && !result.team && result.losers.length > 0 && { lost: true }),
    points: pointsOf(slug, s, count),
  };
}

export interface Standing {
  seat: number;
  name: string;
  wins: number;
  points: number | null;
}

/** Bảng điểm xếp từ cao xuống. Rỗng khi không có gì để đếm theo người (chỉ thắng thua theo phe). */
export function standings(slug: string, rounds: Round[]): Standing[] {
  const last = rounds.at(-1);
  if (!last) return [];
  const scored = rounds.some((r) => r.points);
  if (!scored && !rounds.some((r) => r.winners.length || r.lost)) return [];
  return last.names
    .map((name, seat) => ({
      seat,
      name: name || named(seat, ''),
      wins: rounds.filter((r) => r.winners.includes(seat)).length,
      points: !scored ? null
        : CARRY.includes(slug) ? last.points?.[seat] ?? 0
          : rounds.reduce((sum, r) => sum + (r.points?.[seat] ?? 0), 0),
    }))
    .sort((a, b) => (b.points ?? 0) - (a.points ?? 0) || b.wins - a.wins);
}

/** Số ván mỗi phe thắng, nhiều trước. */
export function teamWins(rounds: Round[]): [string, number][] {
  const count = new Map<string, number>();
  for (const r of rounds) if (r.team) count.set(r.team, (count.get(r.team) ?? 0) + 1);
  return [...count].sort((a, b) => b[1] - a[1]);
}

/** Người (hoặc phe) đứng đầu và đứng chót cả lượt; hoà hết thì cả hai rỗng. */
export function ends(slug: string, rounds: Round[]): { won: string[]; lost: string[] } {
  const rows = standings(slug, rounds);
  if (rows.length) {
    const rank = (r: Standing) => `${r.points ?? 0}/${r.wins}`;
    const [top, bottom] = [rank(rows[0]!), rank(rows.at(-1)!)];
    if (top === bottom) return { won: [], lost: [] };
    return { won: rows.filter((r) => rank(r) === top).map((r) => r.name), lost: rows.filter((r) => rank(r) === bottom).map((r) => r.name) };
  }
  const teams = teamWins(rounds);
  const best = teams.filter(([, n]) => n === teams[0]![1]);
  return { won: best.length === 1 ? [best[0]![0]] : [], lost: [] };
}

// ---------- Lưu trong máy ----------

/** `table` rỗng là bàn chơi một máy, còn lại là mã phòng. Đổi phòng thì tính lượt mới. */
const keyOf = (slug: string, table: string) => `ovbg.${slug}.luot${table ? '.phong' : ''}`;
const watchers = new Set<() => void>();
const changed = () => watchers.forEach((w) => w());
export const watchRounds = (w: () => void) => { watchers.add(w); return () => { watchers.delete(w); }; };

const NONE: Round[] = [];
const cache = new Map<string, { raw: string; rounds: Round[] }>();

/** Cùng một dữ liệu thì trả cùng một mảng (cho `useSyncExternalStore`). */
export function readRounds(slug: string, table: string): Round[] {
  const key = keyOf(slug, table);
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return NONE;
    const hit = cache.get(key + table);
    if (hit?.raw === raw) return hit.rounds;
    const saved = JSON.parse(raw) as { table: string; rounds: Round[] };
    const rounds = saved.table === table ? saved.rounds : NONE;
    cache.set(key + table, { raw, rounds });
    return rounds;
  } catch {
    return NONE;
  }
}

export function addRound(slug: string, table: string, round: Round) {
  localStorage.setItem(keyOf(slug, table), JSON.stringify({ table, rounds: [...readRounds(slug, table), round] }));
  changed();
}

export function clearRounds(slug: string, table: string) {
  localStorage.removeItem(keyOf(slug, table));
  changed();
}
