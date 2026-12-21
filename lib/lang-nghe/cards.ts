// Làng nghề: dữ liệu bài, ô hành động và phần thưởng hội thi.
import { tr } from '../i18n';

/** Phần nhận được: xu, gạo, dân phu (vào hội thi cuối vòng), rút bài, điểm, thanh danh ở một làng. */
export interface Gain { xu?: number; gao?: number; troop?: number; draw?: number; vp?: number; fac?: [number, number] }
export interface Card { id: number; name: string; sign: number; cost: number; buy: number; force: number; put: Gain }
export interface Space { name: string; sign: number; pay?: { xu?: number; gao?: number }; gain: Gain }

/** Bốn dấu hiệu: lá có dấu nào thì chỉ đặt thợ được vào ô cùng dấu. */
export const SIGNS = [
  { name: tr('Ruộng'), glyph: 'com', color: '#cfe3a8' },
  { name: tr('Xưởng'), glyph: 'gom', color: '#f0c9a0' },
  { name: tr('Chợ'), glyph: 'chophien', color: '#f3dc8e' },
  { name: tr('Đình'), glyph: 'vanmieu', color: '#c9bde6' },
] as const;
/** Ba làng tranh thanh danh. */
export const FACS = [tr('Làng Gốm'), tr('Làng Lụa'), tr('Làng Giấy')];
export const FAC_COLOR = ['#c8402f', '#7a4a86', '#2f7d55'];

const c = (id: number, name: string, sign: number, cost: number, buy: number, force: number, put: Gain): Card => ({ id, name, sign, cost, buy, force, put });

// Bộ khởi đầu (id 0–3, mỗi lá 2 bản) rồi các lá ngoài chợ (id 4–17, mỗi lá 2 bản).
export const CARDS: Card[] = [
  c(0, tr('Thợ cày'), 0, 0, 1, 0, { gao: 1 }),
  c(1, tr('Thợ gốm'), 1, 0, 0, 1, { xu: 1 }),
  c(2, tr('Người bán rong'), 2, 0, 1, 0, { xu: 1 }),
  c(3, tr('Cụ đồ'), 3, 0, 1, 0, { draw: 1 }),
  c(4, tr('Chủ ruộng'), 0, 3, 1, 0, { gao: 2 }),
  c(5, tr('Người gặt'), 0, 2, 1, 1, { gao: 1 }),
  c(6, tr('Lão nông thông thái'), 0, 5, 2, 0, { gao: 1, draw: 1 }),
  c(7, tr('Thợ rèn'), 1, 3, 0, 2, { troop: 1 }),
  c(8, tr('Thợ cả'), 1, 4, 1, 1, { troop: 1, xu: 1 }),
  c(9, tr('Đội trưởng phu'), 1, 5, 0, 3, { troop: 2 }),
  c(10, tr('Thợ khéo'), 1, 2, 1, 0, { xu: 1, fac: [0, 1] }),
  c(11, tr('Lái buôn'), 2, 3, 2, 0, { xu: 2 }),
  c(12, tr('Chủ ghe'), 2, 4, 2, 0, { xu: 1, gao: 1 }),
  c(13, tr('Bà bán lụa'), 2, 5, 3, 0, { xu: 2, fac: [1, 1] }),
  c(14, tr('Ông lý'), 3, 3, 1, 0, { fac: [1, 1] }),
  c(15, tr('Bà cô'), 3, 4, 1, 1, { fac: [2, 1], xu: 1 }),
  c(16, tr('Hương cả'), 3, 5, 2, 0, { fac: [0, 2] }),
  c(17, tr('Quan huyện'), 3, 6, 2, 1, { vp: 1, draw: 1 }),
];
export const START = [0, 0, 1, 1, 2, 2, 3, 3];
export const MARKET_IDS = CARDS.filter((x) => x.id >= 4).flatMap((x) => [x.id, x.id]);

export const SPACES: Space[] = [
  { name: tr('Ruộng lúa'), sign: 0, gain: { gao: 2 } },
  { name: tr('Bãi bồi'), sign: 0, gain: { gao: 1, xu: 1 } },
  { name: tr('Lò gốm'), sign: 1, gain: { troop: 1, fac: [0, 1] } },
  { name: tr('Xưởng giấy'), sign: 1, pay: { xu: 1 }, gain: { troop: 2, fac: [2, 1] } },
  { name: tr('Chợ phiên'), sign: 2, gain: { xu: 3 } },
  { name: tr('Chợ lụa'), sign: 2, pay: { gao: 1 }, gain: { xu: 3, fac: [1, 1] } },
  { name: tr('Đình làng'), sign: 3, pay: { gao: 3 }, gain: { vp: 1 } },
  { name: tr('Hội đồng'), sign: 3, pay: { xu: 1 }, gain: { draw: 1, fac: [2, 1] } },
];

export interface Contest { name: string; first: Gain; second: Gain }
/** Hội thi tài cuối mỗi vòng: người đông sức nhất lĩnh phần nhất, kế đó phần nhì. */
export const CONTESTS: Contest[] = [
  { name: tr('Thi gánh thóc'), first: { gao: 2, xu: 1 }, second: { gao: 1 } },
  { name: tr('Hội chợ làng'), first: { xu: 3, vp: 1 }, second: { xu: 1 } },
  { name: tr('Thi nặn gốm'), first: { fac: [0, 2], xu: 1 }, second: { fac: [0, 1] } },
  { name: tr('Thi dệt lụa'), first: { fac: [1, 2], xu: 1 }, second: { fac: [1, 1] } },
  { name: tr('Thi làm giấy'), first: { fac: [2, 2], xu: 1 }, second: { fac: [2, 1] } },
  { name: tr('Rước kiệu'), first: { vp: 2 }, second: { xu: 2 } },
  { name: tr('Hội đình'), first: { vp: 1, draw: 2 }, second: { draw: 1 } },
  { name: tr('Đại hội các làng'), first: { vp: 2, xu: 2 }, second: { vp: 1 } },
];
