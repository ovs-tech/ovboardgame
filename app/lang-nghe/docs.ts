// Công dụng từng lá bài, suy ra từ dữ liệu để không lệch với luật.
import { tr } from '../../lib/i18n';
import { createElement } from 'react';
import { CARDS, FACS, SIGNS, SPACES, type Card, type Gain } from '../../lib/lang-nghe/cards';
import { Glyph, type GlyphName } from '../card-art';
import type { CardDoc } from '../card-info';

export const signArt = (sign: number) => createElement(Glyph, { n: SIGNS[sign]!.glyph as GlyphName });

/** Chữ ngắn cho một phần thưởng. */
export const gainText = (g: Gain) => [
  g.xu ? `${g.xu}💰` : '', g.gao ? `${g.gao}🌾` : '', g.troop ? `${g.troop}👥` : '', g.draw ? tr('rút {0}', g.draw) : '',
  g.vp ? `${g.vp}⭐` : '', g.fac ? `${FACS[g.fac[0]]} +${g.fac[1]}` : '',
].filter(Boolean).join(' ');

export const cardLine = (c: Card) => [c.buy ? tr('mua {0}', c.buy) : '', c.force ? tr('sức {0}', c.force) : '', gainText(c.put)].filter(Boolean).join(' · ');

export function cardDoc(c: Card): CardDoc {
  return {
    icon: signArt(c.sign), name: c.name, color: SIGNS[c.sign]!.color, group: c.cost ? tr('Bài ngoài chợ') : tr('Bài khởi đầu'),
    tag: tr('dấu {0}, giá {1}', SIGNS[c.sign]!.name, c.cost),
    note: tr('Đặt thợ vào ô dấu {0}: nhận {1}. Lộ bài: {2} lực mua, {3} sức.', SIGNS[c.sign]!.name, gainText(c.put) || tr('không gì'), c.buy, c.force),
  };
}

export const DOCS: CardDoc[] = [
  ...CARDS.map(cardDoc),
  ...SPACES.map((s): CardDoc => ({
    icon: signArt(s.sign), name: s.name, color: SIGNS[s.sign]!.color, group: tr('Ô hành động'), tag: tr('dấu {0}', SIGNS[s.sign]!.name),
    note: `${s.pay ? tr('Trả {0}, được ', gainText(s.pay)) : ''}${gainText(s.gain)}`,
  })),
];
