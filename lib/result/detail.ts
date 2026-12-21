// Một dòng thành tích của từng ghế trên biên bản cuối ván.
import { points } from '../dao-hoang/rules.ts';
import { ROLE_NAMES } from '../dau-sung/rules.ts';
import { tr } from '../i18n/index.ts';
import { score as choNoi } from '../cho-noi/rules.ts';
import { score } from '../ky-quan/rules.ts';
import { score as duoScore } from '../song-thanh/rules.ts';
import { points as langNgheVp } from '../lang-nghe/rules.ts';
import { assets } from '../ti-phu/rules.ts';

type Any = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

/** Chuỗi rỗng khi game không có gì để đếm (cờ vua, lô tô…). */
export function detailOf(slug: string, s: Any, p: number): string {
  const pts = (n: number) => tr('{0} điểm', n);
  const cards = (n: number) => tr('{0} lá', n);
  switch (slug) {
    case 'ti-phu': return s.out[p] ? tr('phá sản') : tr('tiền {0} · tài sản {1}', s.money[p], assets(s as Parameters<typeof assets>[0], p));
    case 'lap-ban': return tr('{0} sao · {1} xu', s.players[p].stars.length, s.players[p].xu);
    case 'dao-hoang': return pts(points(s as Parameters<typeof points>[0], p, true));
    case 'ky-quan': return pts(score(s as Parameters<typeof score>[0], p).total);
    case 'song-thanh': return pts(duoScore(s as Parameters<typeof duoScore>[0], p).total);
    case 'cho-noi': return pts(choNoi(s as Parameters<typeof choNoi>[0], p).total);
    case 'lang-nghe': return pts(langNgheVp(s as Parameters<typeof langNgheVp>[0], p));
    case 'lat-gach': return pts(s.boards[p].score);
    case 'tho-ngoc': return pts(s.players[p].points);
    case 'o-an-quan': return pts(s.score[p]);
    case 'pho-cho': return tr('{0} xu', s.coins[p]);
    case 'giu-ai': return tr('{0} ải', s.owner.filter((o: number | null) => o === p).length);
    case 'tien-len': return tr('hạng {0}', s.ranking.indexOf(p) + 1);
    case 'sac-mau': return cards(s.hands[p].length);
    case 'bom-hen-gio': return s.alive[p] ? cards(s.hands[p].length) : '💥';
    case 'dau-sung': return `${ROLE_NAMES[s.players[p].role as keyof typeof ROLE_NAMES]}${s.players[p].life ? '' : ' 💀'}`;
    case 'noi-gian': return s.roles[p] === 'gian' ? tr('Gián điệp') : tr('Phe ta');
    default: return Array.isArray(s.scores) ? pts(s.scores[p]) : '';
  }
}
