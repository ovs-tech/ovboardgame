// Ai thắng, ai thua khi một ván xong, đọc từ `State` của mọi game. Dùng cho biên bản cuối ván.
import { winners as baiCao } from '../bai-cao/rules.ts';
import { tr } from '../i18n/index.ts';
import { compare } from '../xi-lat/rules.ts';

export interface Result {
  /** Ghế thắng. */
  winners: number[];
  /** Ghế thua; hoà thì cả hai danh sách đều rỗng. */
  losers: number[];
  /** Phe thắng, khi game thắng thua theo phe chứ không theo ghế. */
  team?: string;
}

type Any = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

/** Cá ngựa và ma sói có biên bản riêng, tự gắn thẻ vào đó. */
export const OWN_REPORT = ['ca-ngua', 'ma-soi'];

/** `count`: số ghế của ván. */
export function resultOf(slug: string, s: Any, count: number): Result | null {
  if (!s.over || OWN_REPORT.includes(slug)) return null;
  if (slug === 'mat-danh') return team(tr('Đội {0}', s.winner === 0 ? tr('Đỏ') : tr('Xanh')));
  if (slug === 'noi-gian') return team(s.winner === 'ta' ? tr('Phe ta') : tr('Gián điệp'));
  if (slug === 'dau-sung') return team(s.winner);

  const seats = Array.from({ length: count }, (_, p) => p);
  if (slug === 'tru-yeu') return s.win ? { winners: seats, losers: [] } : { winners: [], losers: seats };
  if (slug === 'rut-go') {
    return s.loser === null ? { winners: [], losers: [] } : { winners: seats.filter((p) => p !== s.loser), losers: [s.loser] };
  }

  let won: number[];
  if (slug === 'bai-cao') won = baiCao(s.hands);
  else if (slug === 'mau-binh') won = seats.filter((p) => s.points[p] === Math.max(...s.points) && s.points[p] > 0);
  else if (slug === 'xi-lat') {
    const beat = seats.filter((p) => p !== s.dealer && compare(s.hands[p], s.hands[s.dealer]) > 0);
    const lost = seats.some((p) => p !== s.dealer && compare(s.hands[p], s.hands[s.dealer]) < 0);
    won = beat.length ? beat : lost ? [s.dealer] : [];
  } else if (slug === 'tien-len') won = [s.ranking[0]];
  else if (s.result) won = [s.result.winner];
  else if (s.winners) won = s.winners;
  else won = typeof s.winner === 'number' ? [s.winner] : [];

  return { winners: won, losers: won.length ? seats.filter((p) => !won.includes(p)) : [] };
}

const team = (name: string): Result => ({ winners: [], losers: [], team: name });
