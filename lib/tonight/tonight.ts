// "Tối nay chơi gì": tiêu đề, lời dẫn và gợi ý hộp game theo giờ, thứ trong tuần, dịp lễ,
// số người đang ngồi và lịch sử chơi. Hàm thuần, nhận `Date` để test được.
import type { Key } from '../i18n/dict';

export type Daypart = 'morning' | 'noon' | 'afternoon' | 'evening' | 'night';
export type Special = 'tet' | 'trungthu' | 'noel' | 'newyear';
export type Why = 'quick' | 'easy' | 'long' | 'party' | 'brain' | 'holiday' | 'fresh' | 'again' | 'pick';

export interface Candidate {
  slug: string;
  min: number;
  max: number;
  time: string; // "10–30 phút"
  bots?: false;
}

export interface Pick {
  slug: string;
  why: Why;
}

export function daypart(date: Date): Daypart {
  const h = date.getHours();
  if (h >= 5 && h < 11) return 'morning';
  if (h >= 11 && h < 14) return 'noon';
  if (h >= 14 && h < 18) return 'afternoon';
  if (h >= 18 && h < 22) return 'evening';
  return 'night';
}

/** Thứ bảy, chủ nhật, và tối thứ sáu (đã nghỉ cuối tuần rồi). */
export function isWeekend(date: Date): boolean {
  const d = date.getDay();
  return d === 0 || d === 6 || (d === 5 && date.getHours() >= 18);
}

// Mùng một Tết và rằm tháng tám (dương lịch), tra theo lịch âm; chỉ khai đến 2030, sau đó
// không có dịp này cho tới khi bổ sung thêm.
const TET = ['2025-01-29', '2026-02-17', '2027-02-06', '2028-01-26', '2029-02-13', '2030-02-03'];
const TRUNG_THU = ['2025-10-06', '2026-09-25', '2027-09-15', '2028-10-03', '2029-09-22', '2030-09-12'];

const dayNumber = (date: Date) => Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5);
const near = (list: string[], date: Date, before: number, after: number) =>
  list.some((s) => {
    const diff = dayNumber(date) - Math.floor(Date.parse(`${s}T00:00:00Z`) / 864e5);
    return diff >= -before && diff <= after;
  });

/** Dịp đặc biệt đang tới gần hoặc đang diễn ra. */
export function special(date: Date): Special | null {
  const m = date.getMonth() + 1, d = date.getDate();
  if (m === 12 && d >= 22 && d <= 26) return 'noel';
  if ((m === 12 && d === 31) || (m === 1 && d === 1)) return 'newyear';
  if (near(TET, date, 3, 4)) return 'tet'; // 30 Tết tới mùng 5
  if (near(TRUNG_THU, date, 0, 0)) return 'trungthu';
  return null;
}

export function headingKey(date: Date): Key {
  const s = special(date);
  if (s) return `tonight.${s}`;
  const part = daypart(date);
  return isWeekend(date) ? `tonight.weekend.${part}` : `tonight.${part}`;
}

export function subKey(date: Date): Key {
  const s = special(date);
  if (s) return `tonight.sub.${s}`;
  const part = daypart(date);
  if (part === 'evening' && isWeekend(date)) return 'tonight.sub.weekend.evening';
  return `tonight.sub.${part}`;
}

// Tính chất từng hộp: dễ vào, vui cả bàn, cần động não; dịp lễ nào hợp hộp nào.
const EASY = ['ca-ngua', 'tien-len', 'bai-cao', 'xi-lat', 'lo-to', 'rut-go', 'sac-mau', 'mam-com', 'o-an-quan', 'cat-te'];
const PARTY = ['ma-soi', 'noi-gian', 'bom-hen-gio', 'dau-sung', 'mat-danh', 'tranh-mong', 'lo-to', 'bai-cao', 'rut-go', 'sac-mau'];
const BRAIN = ['co-vua', 'co-tuong', 'giu-ai', 'mat-tham', 'ghep-dat', 'tho-ngoc', 'lat-gach', 'ky-quan', 'song-thanh', 'pho-cho', 'thap-den', 'dao-hoang', 'tru-yeu', 'lang-nghe', 'cho-noi', 'lap-ban'];
const HOLIDAY: Record<Special, string[]> = {
  tet: ['bai-cao', 'lo-to', 'o-an-quan', 'ca-ngua', 'xi-to', 'lieng', 'cat-te', 'ti-phu', 'phom', 'tien-len'],
  trungthu: ['o-an-quan', 'rut-go', 'lo-to', 'mam-com', 'ca-ngua', 'tranh-mong'],
  noel: ['tranh-mong', 'mam-com', 'tru-yeu', 'lo-to', 'rut-go', 'ky-quan', 'bom-hen-gio'],
  newyear: ['lo-to', 'bai-cao', 'bom-hen-gio', 'sac-mau', 'xi-to', 'ti-phu'],
};

/** Số phút của ván dài nhất trong "10–30 phút". */
export const longest = (time: string) => Math.max(...(time.match(/\d+/g) ?? ['20']).map(Number));

/** Hộp có vừa số người đang ngồi không (0 là chưa chọn; một người thì chơi với máy). */
export const fitsSeats = (g: Candidate, seats: number) =>
  !seats || (seats === 1 && g.bots !== false) || (seats >= g.min && seats <= g.max);

/** Số giả ngẫu nhiên cố định theo chuỗi, để gợi ý không nhảy lung tung mỗi lần vẽ lại. */
function noise(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return ((h >>> 0) % 1000) / 1000;
}

export interface Context {
  seats: number;
  plays: Record<string, number>;
}

/** Điểm của một hộp lúc này, kèm lý do nặng ký nhất. */
function score(g: Candidate, now: Date, ctx: Context, totalPlays: number): [number, Why] {
  const part = daypart(now);
  const weekend = isWeekend(now);
  const special_ = special(now);
  const mx = longest(g.time);
  const reasons: [number, Why][] = [];
  const add = (n: number, why: Why) => reasons.push([n, why]);

  if (part === 'morning' || part === 'noon') {
    if (mx <= 15) add(3, 'quick'); else if (mx <= 25) add(1, 'quick'); else if (mx > 40) add(-2, 'quick');
  } else if (part === 'afternoon') {
    if (EASY.includes(g.slug)) add(2, 'easy');
    if (mx <= 40) add(1, 'easy'); else if (mx > 60) add(-1, 'easy');
  } else if (part === 'evening') {
    if (weekend) {
      if (mx >= 30) add(3, 'long');
      if (BRAIN.includes(g.slug)) add(1, 'brain');
    } else {
      if (mx >= 15 && mx <= 40) add(1, 'long');
      if (PARTY.includes(g.slug)) add(1, 'party');
      if (mx > 60) add(-1, 'long');
    }
  } else {
    if (mx <= 20 && PARTY.includes(g.slug)) add(3, 'party');
    else if (mx <= 15) add(2, 'quick');
    if (mx > 40) add(-2, 'quick');
  }
  if (special_ && HOLIDAY[special_].includes(g.slug)) add(4, 'holiday');

  const played = ctx.plays[g.slug] ?? 0;
  if (totalPlays > 0 && played === 0) add(1.5, 'fresh');
  if (played >= 3) add(1, 'again');

  const sum = reasons.reduce((a, [n]) => a + n, 0);
  const best = reasons.filter(([n]) => n > 0).sort((a, b) => b[0] - a[0])[0];
  // Mỗi buổi trong ngày một cách xáo riêng, nên đổi buổi là đổi gợi ý.
  const jitter = noise(`${g.slug}|${now.getFullYear()}-${now.getMonth()}-${now.getDate()}|${part}`) * 2;
  return [sum + jitter, best?.[1] ?? 'pick'];
}

/** Vài hộp hợp nhất lúc này, đã loại hộp không vừa số người. */
export function suggest(now: Date, games: readonly Candidate[], ctx: Context, count = 3): Pick[] {
  const totalPlays = Object.values(ctx.plays).reduce((a, n) => a + n, 0);
  return games
    .filter((g) => fitsSeats(g, ctx.seats))
    .map((g) => ({ slug: g.slug, ...(([s, why]) => ({ s, why }))(score(g, now, ctx, totalPlays)) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, count)
    .map(({ slug, why }) => ({ slug, why }));
}

/** Một hộp bất kỳ trong số hộp vừa số người, không trùng `except`. `roll` là số trong [0, 1). */
export function surprise(games: readonly Candidate[], seats: number, roll: number, except: string[] = []): string | null {
  const pool = games.filter((g) => fitsSeats(g, seats) && !except.includes(g.slug));
  return pool.length ? pool[Math.floor(roll * pool.length) % pool.length]!.slug : null;
}
