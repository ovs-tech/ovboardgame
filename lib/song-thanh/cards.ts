// Song Thành: hai thành phố đua dựng phố, giữ biên và gom học thuật. Tài nguyên: 0 gỗ, 1 đá, 2 gạch, 3 kính, 4 giấy.
import { tr } from '../i18n';

export const RES = ['🌲', '🗿', '🧱', '🍶', '📜'];
export type Type = 'tho' | 'tinh' | 'dan' | 'buon' | 'quan' | 'hoc' | 'hoi';
export const TYPES: Record<Type, { name: string; color: string }> = {
  tho: { name: tr('Nguyên liệu'), color: '#c9a27a' },
  tinh: { name: tr('Thủ công'), color: '#c5cad3' },
  dan: { name: tr('Dân sinh'), color: '#9cc3f0' },
  buon: { name: tr('Buôn bán'), color: '#f3d36b' },
  quan: { name: tr('Quân sự'), color: '#ee8b8b' },
  hoc: { name: tr('Học thuật'), color: '#9fd9a4' },
  hoi: { name: tr('Phường hội'), color: '#c4a5e0' },
};
/** Phần thưởng của một lá hay một tầng kỳ quan. */
export interface Gain { vp?: number; coins?: number; shields?: number; science?: number; make?: number[]; again?: boolean }
export interface Card extends Gain { id: number; age: number; name: string; type: Type; res: number[]; coin: number }

type Row = [name: string, type: Type, res: number[], coin: number, gain: Gain, copies?: number];
const AGE: Row[][] = [
  [
    [tr('Xưởng cưa'), 'tho', [], 0, { make: [0] }, 2],
    [tr('Mỏ đá'), 'tho', [], 0, { make: [1] }, 2],
    [tr('Lò gạch'), 'tho', [], 0, { make: [2] }, 2],
    [tr('Lò kính'), 'tinh', [], 1, { make: [3] }],
    [tr('Xưởng giấy'), 'tinh', [], 1, { make: [4] }],
    [tr('Đồn gác'), 'quan', [2], 0, { shields: 1 }, 2],
    [tr('Chòi canh'), 'quan', [0], 0, { shields: 1 }],
    [tr('Nhà ngói'), 'dan', [1], 0, { vp: 3 }, 2],
    [tr('Giếng làng'), 'dan', [], 0, { vp: 2 }],
    [tr('Y quán'), 'hoc', [3], 0, { science: 0 }],
    [tr('Đài thiên văn'), 'hoc', [4], 0, { science: 1 }],
    [tr('Nhà in'), 'hoc', [3], 0, { science: 2 }],
    [tr('Xưởng đo đạc'), 'hoc', [4], 0, { science: 3 }],
    [tr('Quán trọ'), 'buon', [], 0, { coins: 4 }],
    [tr('Chợ phiên'), 'buon', [], 0, { coins: 3 }],
  ],
  [
    [tr('Xưởng cưa lớn'), 'tho', [], 2, { make: [0, 0] }],
    [tr('Mỏ đá lớn'), 'tho', [], 2, { make: [1, 1] }],
    [tr('Lò gạch lớn'), 'tho', [], 2, { make: [2, 2] }],
    [tr('Xưởng kính lớn'), 'tinh', [], 2, { make: [3] }],
    [tr('Xưởng giấy lớn'), 'tinh', [], 2, { make: [4] }],
    [tr('Doanh trại'), 'quan', [2, 0], 0, { shields: 2 }, 2],
    [tr('Trường bắn'), 'quan', [1, 3], 0, { shields: 2 }, 2],
    [tr('Đình làng'), 'dan', [1, 1, 2], 0, { vp: 5 }, 2],
    [tr('Chùa nhỏ'), 'dan', [0, 3], 0, { vp: 4 }],
    [tr('Cầu ngói'), 'dan', [2, 2], 0, { vp: 4 }],
    [tr('Thư viện'), 'hoc', [4, 3], 0, { science: 4 }],
    [tr('Học đường'), 'hoc', [4, 4], 0, { science: 5 }],
    [tr('Nhà thuốc'), 'hoc', [3, 3], 0, { science: 0 }, 2],
    [tr('Chợ lớn'), 'buon', [], 0, { coins: 6 }, 2],
    [tr('Bến sông'), 'buon', [0], 0, { coins: 5 }],
  ],
  [
    [tr('Thành luỹ'), 'quan', [1, 1, 2], 0, { shields: 3 }, 2],
    [tr('Pháo đài'), 'quan', [0, 2, 3], 0, { shields: 3 }, 2],
    [tr('Phủ đường'), 'dan', [1, 1, 3], 0, { vp: 7 }, 2],
    [tr('Văn miếu'), 'dan', [0, 1, 4], 0, { vp: 8 }, 2],
    [tr('Cổng thành'), 'dan', [2, 2, 1], 0, { vp: 6 }, 2],
    [tr('Quốc tử giám'), 'hoc', [4, 3, 3], 0, { science: 1 }, 2],
    [tr('Viện hàn lâm'), 'hoc', [4, 4, 0], 0, { science: 2 }],
    [tr('Đài quan sát'), 'hoc', [3, 4, 1], 0, { science: 3 }],
    [tr('Phòng khảo cứu'), 'hoc', [4, 3, 2], 0, { science: 5 }],
    [tr('Hội thương'), 'hoi', [0, 1], 3, { vp: 5, coins: 6 }],
    [tr('Hội thợ'), 'hoi', [2, 3], 3, { vp: 6, coins: 4 }],
    [tr('Hội học'), 'hoi', [4, 3], 3, { vp: 7 }],
    [tr('Hội binh'), 'hoi', [1, 2], 3, { vp: 4, shields: 1 }],
    [tr('Hội nghề'), 'hoi', [0, 4], 3, { vp: 6, coins: 3 }],
  ],
];

export const CARDS: Card[] = AGE.flatMap((rows, a) =>
  rows.flatMap(([name, type, res, coin, gain, copies = 1]) => Array.from({ length: copies }, () => ({ name, type, res, coin, ...gain, age: a + 1 }))),
).map((c, id) => ({ ...c, id }));

export interface Wonder { name: string; cost: number[]; gain: Gain }
export const WONDERS: Wonder[] = [
  { name: tr('Tháp Chuông'), cost: [0, 1, 1, 3], gain: { vp: 3, again: true } },
  { name: tr('Cầu Nhịp'), cost: [2, 2, 3, 4], gain: { vp: 4, coins: 6 } },
  { name: tr('Thành Cổ'), cost: [1, 1, 2, 2], gain: { vp: 3, shields: 2 } },
  { name: tr('Đài Sao'), cost: [3, 3, 4, 0], gain: { vp: 3, again: true } },
  { name: tr('Chùa Nổi'), cost: [0, 0, 1, 3], gain: { vp: 4, coins: 3 } },
  { name: tr('Hải Đăng'), cost: [1, 2, 2, 4], gain: { vp: 5 } },
  { name: tr('Cổng Rồng'), cost: [2, 3, 3, 1], gain: { vp: 3, shields: 2 } },
  { name: tr('Vườn Treo'), cost: [0, 3, 4, 4], gain: { vp: 4, coins: 6, again: true } },
];
