// Công dụng từng lá và từng kỳ quan, suy ra từ chính dữ liệu của lá để không lệch với luật.
import { tr } from '../../lib/i18n';
import { CARDS, RES, TYPES, WONDERS, type Card, type Gain, type Per } from '../../lib/ky-quan/cards';
import { createElement } from 'react';
import { Glyph, type GlyphName } from '../card-art';
import type { CardDoc } from '../card-info';

const NAMES = [tr('gỗ'), tr('đá'), tr('gạch'), tr('quặng'), tr('kính'), tr('giấy'), tr('lụa')];
const SYMBOLS = ['⚕️', '⚙️', '📖'];
const WHO = { self: tr('của mình'), near: tr('của hai hàng xóm'), all: tr('của mình và hai hàng xóm') };
const res = (list: number[]) => list.map((r) => RES[r]).join('');
const things = (p: Per) =>
  `${p.of.map((t) => (t === 'tang' ? tr('tầng kỳ quan') : t === 'thua' ? tr('trận thua') : tr('lá {0}', TYPES[t].name))).join(', ')} ${WHO[p.who]}`;

function describe(g: Gain): string {
  const out: string[] = [];
  if (g.make) out.push(tr('Cho {0} mỗi lượt.', g.make.map((o) => o.map((r) => `${RES[r]} ${NAMES[r]}`).join(tr(' hoặc '))).join(tr(' và '))));
  if (g.vp) out.push(tr('{0} điểm cuối ván.', g.vp));
  if (g.coins) out.push(tr('Nhận ngay {0} xu.', g.coins));
  if (g.shields) out.push(tr('{0} khiên 🛡️ để so với hai hàng xóm cuối mỗi thời đại.', g.shields));
  if (g.science !== undefined) {
    out.push(tr('{0}: cuối ván mỗi loại tính bình phương số lượng, đủ bộ ba loại thêm 7.', g.science === 3 ? tr('Ký hiệu học thuật tự chọn khi tính điểm') : tr('Ký hiệu học thuật {0}', SYMBOLS[g.science])));
  }
  if (g.trade === 'made') out.push(tr('Mua kính, giấy, lụa của hai hàng xóm chỉ 1 xu một món.'));
  else if (g.trade) out.push(tr('Mua gỗ, đá, gạch, quặng của hàng xóm bên {0} chỉ 1 xu một món.', g.trade === 'left' ? tr('trái') : tr('phải')));
  if (g.per?.coins) out.push(tr('Nhận ngay {0} xu cho mỗi {1}.', g.per.coins, things(g.per)));
  if (g.per?.vp) out.push(tr('Cuối ván {0} điểm cho mỗi {1}.', g.per.vp, things(g.per)));
  return out.join(' ');
}

const ICONS: Record<Card['type'], GlyphName> = { tho: 'tho', tinh: 'tinh', dan: 'dan', buon: 'buon', quan: 'khien', hoc: 'hoc', hoi: 'hoi' };
const art = (n: GlyphName) => createElement(Glyph, { n });
export const typeArt = (c: Card) => art(ICONS[c.type]);
// Cùng thứ tự với `WONDERS`.
const WONDER_ART = ['thapcham', 'hoangthanh', 'motcot', 'coloa', 'vanmieu', 'phoHoi', 'thaprua'] as const;
export const wonderArt = (i: number) => art(WONDER_ART[i]!);

export function cardDoc(c: Card): CardDoc {
  const price = c.price ? `${c.price} xu` : res(c.cost) || tr('miễn phí');
  const sale = c.make ? (c.type === 'tho' || c.type === 'tinh' ? tr('Hàng xóm mua được nguồn này.') : tr('Chỉ mình bạn dùng.')) : '';
  return {
    icon: typeArt(c), name: c.name, color: TYPES[c.type].color, tag: tr('{0}, giá {1}', TYPES[c.type].name, price), group: tr('Thời đại {0}', c.age),
    note: [describe(c), sale, c.from ? tr('Đã có {0} thì xây miễn phí.', c.from) : ''].filter(Boolean).join(' '),
  };
}

export const DOCS: CardDoc[] = [
  ...CARDS.map(cardDoc),
  ...WONDERS.map((w, i): CardDoc => ({
    icon: wonderArt(i), color: '#e8c98a', name: w.name, tag: `cho ${res([w.res])} ${NAMES[w.res]}`, group: tr('Kỳ quan'),
    note: w.stages.map((s, i) => tr('Tầng {0} (giá {1}): {2}', i + 1, res(s.cost), describe(s))).join(' '),
  })),
];
