// Bộ bài và nhân vật của Đấu súng miền biên.
import { tr } from '../i18n';
export type Kind =
  | 'ban' | 'ne' | 'ruou' | 'quan' | 'sungmay' | 'phuckich' | 'thachdau' | 'xengua' | 'khobac' | 'chophien' | 'moctui' | 'phada'
  | 'lienthanh' | 'sung2' | 'sung3' | 'sung4' | 'sung5' | 'thung' | 'ongngam' | 'nguahoang' | 'traigiam' | 'thuocno';

export const CARDS: Record<Kind, { name: string; icon: string; n: number; gear?: boolean; range?: number; note: string }> = {
  ban: { name: tr('Nổ súng'), icon: '🔫', n: 25, note: tr('Bắn một người trong tầm. Mỗi lượt một phát.') },
  ne: { name: tr('Né đạn'), icon: '💨', n: 12, note: tr('Đỡ một phát đạn.') },
  ruou: { name: tr('Bình rượu'), icon: '🍺', n: 6, note: tr('Hồi 1 máu. Tự dùng khi sắp gục.') },
  quan: { name: tr('Mở quán'), icon: '🍻', n: 1, note: tr('Mọi người hồi 1 máu.') },
  sungmay: { name: tr('Súng máy'), icon: '💥', n: 1, note: tr('Bắn tất cả người khác.') },
  phuckich: { name: tr('Phục kích'), icon: '🏹', n: 2, note: tr('Ai không bỏ lá Nổ súng thì mất 1 máu.') },
  thachdau: { name: tr('Thách đấu'), icon: '⚔️', n: 3, note: tr('Thay nhau bỏ Nổ súng, ai hết trước mất 1 máu.') },
  xengua: { name: tr('Xe ngựa'), icon: '🐎', n: 2, note: tr('Rút 2 lá.') },
  khobac: { name: tr('Kho bạc'), icon: '💰', n: 1, note: tr('Rút 3 lá.') },
  chophien: { name: tr('Chợ phiên'), icon: '🛒', n: 2, note: tr('Lật bài, mỗi người chọn một lá.') },
  moctui: { name: tr('Móc túi'), icon: '🤏', n: 4, note: tr('Lấy một lá của người cách 1.') },
  phada: { name: tr('Phá đám'), icon: '🧨', n: 4, note: tr('Bắt một người bỏ một lá.') },
  lienthanh: { name: tr('Liên thanh'), icon: '⚡', n: 2, gear: true, range: 1, note: tr('Súng tầm 1, bắn bao nhiêu phát cũng được.') },
  sung2: { name: tr('Súng tầm 2'), icon: '🔧', n: 3, gear: true, range: 2, note: tr('Tầm bắn 2.') },
  sung3: { name: tr('Súng tầm 3'), icon: '🔫', n: 1, gear: true, range: 3, note: tr('Tầm bắn 3.') },
  sung4: { name: tr('Súng tầm 4'), icon: '🔩', n: 1, gear: true, range: 4, note: tr('Tầm bắn 4.') },
  sung5: { name: tr('Súng tầm 5'), icon: '🎯', n: 1, gear: true, range: 5, note: tr('Tầm bắn 5.') },
  thung: { name: tr('Thùng gỗ'), icon: '🛢️', n: 2, gear: true, note: tr('Bị bắn thì lật bài, ra ♥ là né.') },
  ongngam: { name: tr('Ống ngắm'), icon: '🔭', n: 1, gear: true, note: tr('Thấy người khác gần hơn 1.') },
  nguahoang: { name: tr('Ngựa hoang'), icon: '🐴', n: 2, gear: true, note: tr('Người khác thấy bạn xa hơn 1.') },
  traigiam: { name: tr('Trại giam'), icon: '⛓️', n: 3, gear: true, note: tr('Đặt lên người khác (trừ Cảnh trưởng). Không lật được ♥ thì mất lượt.') },
  thuocno: { name: tr('Thuốc nổ'), icon: '🕯️', n: 1, gear: true, note: tr('Chuyền vòng. Lật ♠ 2–9 thì nổ, mất 3 máu.') },
};

export const DECK: Kind[] = (Object.keys(CARDS) as Kind[]).flatMap((k) => Array<Kind>(CARDS[k].n).fill(k));

export const HEROES = [
  { name: tr('Gã Lì'), life: 4, note: tr('Mất máu nào rút 1 lá.') },
  { name: tr('Bà Trùm'), life: 3, note: tr('Bị ai làm mất máu thì lấy 1 lá của người đó.') },
  { name: tr('Thợ Đóng Thùng'), life: 4, note: tr('Luôn có sẵn Thùng gỗ.') },
  { name: tr('Tay Lẹ'), life: 4, note: tr('Dùng Nổ súng thay Né và ngược lại.') },
  { name: tr('Cuồng Súng'), life: 4, note: tr('Nổ súng bao nhiêu lần cũng được.') },
  { name: tr('Xạ Thủ'), life: 4, note: tr('Phải 2 lá Né mới đỡ được đạn của người này.') },
  { name: tr('Cô Tay Trắng'), life: 4, note: tr('Hết bài trên tay là rút ngay 1 lá.') },
  { name: tr('Bóng Ma'), life: 3, note: tr('Người khác thấy mình xa hơn 1.') },
  { name: tr('Diều Hâu'), life: 4, note: tr('Thấy người khác gần hơn 1.') },
  { name: tr('Kền Kền'), life: 4, note: tr('Lấy hết bài của người vừa gục.') },
  { name: tr('Thầy Lang'), life: 4, note: tr('Bỏ 2 lá để hồi 1 máu.') },
] as const;
export const LI = 0, TRUM = 1, THUNG = 2, LE = 3, CUONG = 4, XA = 5, TRANG = 6, MA = 7, HAU = 8, KEN = 9, LANG = 10;
