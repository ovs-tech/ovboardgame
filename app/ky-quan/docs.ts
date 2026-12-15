// Công dụng từng lá và từng kỳ quan, suy ra từ chính dữ liệu của lá để không lệch với luật.
import { CARDS, RES, TYPES, WONDERS, type Card, type Gain, type Per } from '../../lib/ky-quan/cards';
import { createElement } from 'react';
import { Glyph, type GlyphName } from '../card-art';
import type { CardDoc } from '../card-info';

const NAMES = ['gỗ', 'đá', 'gạch', 'quặng', 'kính', 'giấy', 'lụa'];
const SYMBOLS = ['⚕️', '⚙️', '📖'];
const WHO = { self: 'của mình', near: 'của hai hàng xóm', all: 'của mình và hai hàng xóm' };
const res = (list: number[]) => list.map((r) => RES[r]).join('');
const things = (p: Per) =>
  `${p.of.map((t) => (t === 'tang' ? 'tầng kỳ quan' : t === 'thua' ? 'trận thua' : `lá ${TYPES[t].name}`)).join(', ')} ${WHO[p.who]}`;

function describe(g: Gain): string {
  const out: string[] = [];
  if (g.make) out.push(`Cho ${g.make.map((o) => o.map((r) => `${RES[r]} ${NAMES[r]}`).join(' hoặc ')).join(' và ')} mỗi lượt.`);
  if (g.vp) out.push(`${g.vp} điểm cuối ván.`);
  if (g.coins) out.push(`Nhận ngay ${g.coins} xu.`);
  if (g.shields) out.push(`${g.shields} khiên 🛡️ để so với hai hàng xóm cuối mỗi thời đại.`);
  if (g.science !== undefined) {
    out.push(`${g.science === 3 ? 'Ký hiệu học thuật tự chọn khi tính điểm' : `Ký hiệu học thuật ${SYMBOLS[g.science]}`}: cuối ván mỗi loại tính bình phương số lượng, đủ bộ ba loại thêm 7.`);
  }
  if (g.trade === 'made') out.push('Mua kính, giấy, lụa của hai hàng xóm chỉ 1 xu một món.');
  else if (g.trade) out.push(`Mua gỗ, đá, gạch, quặng của hàng xóm bên ${g.trade === 'left' ? 'trái' : 'phải'} chỉ 1 xu một món.`);
  if (g.per?.coins) out.push(`Nhận ngay ${g.per.coins} xu cho mỗi ${things(g.per)}.`);
  if (g.per?.vp) out.push(`Cuối ván ${g.per.vp} điểm cho mỗi ${things(g.per)}.`);
  return out.join(' ');
}

const ICONS: Record<Card['type'], GlyphName> = { tho: 'tho', tinh: 'tinh', dan: 'dan', buon: 'buon', quan: 'khien', hoc: 'hoc', hoi: 'hoi' };
const art = (n: GlyphName) => createElement(Glyph, { n });
export const typeArt = (c: Card) => art(ICONS[c.type]);
// Cùng thứ tự với `WONDERS`.
const WONDER_ART = ['thapcham', 'hoangthanh', 'motcot', 'coloa', 'vanmieu', 'phoHoi', 'thaprua'] as const;
export const wonderArt = (i: number) => art(WONDER_ART[i]!);

export function cardDoc(c: Card): CardDoc {
  const price = c.price ? `${c.price} xu` : res(c.cost) || 'miễn phí';
  const sale = c.make ? (c.type === 'tho' || c.type === 'tinh' ? 'Hàng xóm mua được nguồn này.' : 'Chỉ mình bạn dùng.') : '';
  return {
    icon: typeArt(c), name: c.name, color: TYPES[c.type].color, tag: `${TYPES[c.type].name}, giá ${price}`, group: `Thời đại ${c.age}`,
    note: [describe(c), sale, c.from ? `Đã có ${c.from} thì xây miễn phí.` : ''].filter(Boolean).join(' '),
  };
}

export const DOCS: CardDoc[] = [
  ...CARDS.map(cardDoc),
  ...WONDERS.map((w, i): CardDoc => ({
    icon: wonderArt(i), color: '#e8c98a', name: w.name, tag: `cho ${res([w.res])} ${NAMES[w.res]}`, group: 'Kỳ quan',
    note: w.stages.map((s, i) => `Tầng ${i + 1} (giá ${res(s.cost)}): ${describe(s)}`).join(' '),
  })),
];
