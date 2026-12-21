// Dữ liệu tĩnh của Chợ nổi: hàng hoá, bến sông, bộ bài hành động và các vị thần.
import { tr } from '../i18n';

export const GOODS = [
  { name: tr('gạo'), value: 1, color: '#e0b84a' },
  { name: tr('cá'), value: 2, color: '#4a90b8' },
  { name: tr('trái cây'), value: 3, color: '#d8643c' },
  { name: tr('gốm'), value: 4, color: '#a56b46' },
];

export interface City { name: string; good: number; x: number; y: number; adj: number[] }
/** Chín bến dọc sông, toạ độ trên khung 300×230. Bến 0 là nơi xuất phát. */
export const CITIES: City[] = [
  { name: tr('Mỹ Tho'), good: 2, x: 48, y: 52, adj: [1, 2] },
  { name: tr('Bến Tre'), good: 0, x: 48, y: 156, adj: [0, 2] },
  { name: tr('Vĩnh Long'), good: 3, x: 118, y: 100, adj: [0, 1, 3, 4] },
  { name: tr('Sa Đéc'), good: 2, x: 184, y: 40, adj: [2, 4, 5, 6] },
  { name: tr('Cần Thơ'), good: 0, x: 176, y: 148, adj: [2, 3, 6, 7] },
  { name: tr('Châu Đốc'), good: 1, x: 268, y: 36, adj: [3, 6] },
  { name: tr('Long Xuyên'), good: 0, x: 252, y: 104, adj: [3, 4, 5] },
  { name: tr('Sóc Trăng'), good: 3, x: 120, y: 204, adj: [4, 8] },
  { name: tr('Cà Mau'), good: 1, x: 232, y: 196, adj: [7] },
];

export type Kind = 'move' | 'build' | 'harvest' | 'sell' | 'recall' | 'market';
export const KINDS: Record<Kind, { name: string; note: string }> = {
  move: { name: tr('Chèo ghe'), note: tr('Chèo một chiếc ghe đi tối đa 2 bến.') },
  build: { name: tr('Dựng sạp'), note: tr('Dựng sạp ở bến có ghe của bạn: tốn 1 xu cho mỗi sạp đã có ở đó, thêm 1 món hàng của bến.') },
  harvest: { name: tr('Thu hàng'), note: tr('Mỗi sạp của bạn cho 1 món hàng của bến đó.') },
  sell: { name: tr('Bán chợ'), note: tr('Bán tối đa 3 món cùng loại lấy xu.') },
  recall: { name: tr('Về bến'), note: tr('Thu cả bài đã đánh về tay và nhận 2 xu.') },
  market: { name: tr('Đi chợ phiên'), note: tr('Trả hàng để mua một lá ở hàng bài chợ.') },
};

export const GODS = [
  { name: tr('Thần Tài'), note: tr('mỗi 5 xu (xu cộng giá hàng) trong tay') },
  { name: tr('Thần Sông'), note: tr('mỗi sạp của bạn') },
  { name: tr('Thần Chợ'), note: tr('2 điểm cho mỗi loại hàng bạn có sạp') },
  { name: tr('Thần Đất'), note: tr('mỗi 2 lá bài bạn có') },
  { name: tr('Thần Trăng'), note: tr('2 điểm cho mỗi bến bạn dựng sạp đầu tiên') },
];

export interface Card { kind: Kind; god: number; cost: number[] }
const BUYABLE: Kind[] = ['move', 'build', 'harvest', 'sell'];
/** 0–6: bài khởi đầu của mọi người. 7–26: lá mua ở chợ, mỗi thần bốn lá. */
export const CARDS: Card[] = [
  ...(['move', 'build', 'harvest', 'sell', 'recall', 'market', 'move'] as Kind[]).map((kind): Card => ({ kind, god: -1, cost: [] })),
  ...GODS.flatMap((_, god) => BUYABLE.map((kind, a): Card => ({ kind, god, cost: [a, (a + god + 1) % 4] }))),
];
export const START = [0, 1, 2, 3, 4, 5, 6];
export const FIRST_BUY = START.length;
