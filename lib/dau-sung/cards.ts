// Bộ bài và nhân vật của Đấu súng miền biên.
export type Kind =
  | 'ban' | 'ne' | 'ruou' | 'quan' | 'sungmay' | 'phuckich' | 'thachdau' | 'xengua' | 'khobac' | 'chophien' | 'moctui' | 'phada'
  | 'lienthanh' | 'sung2' | 'sung3' | 'sung4' | 'sung5' | 'thung' | 'ongngam' | 'nguahoang' | 'traigiam' | 'thuocno';

export const CARDS: Record<Kind, { name: string; icon: string; n: number; gear?: boolean; range?: number; note: string }> = {
  ban: { name: 'Nổ súng', icon: '🔫', n: 25, note: 'Bắn một người trong tầm. Mỗi lượt một phát.' },
  ne: { name: 'Né đạn', icon: '💨', n: 12, note: 'Đỡ một phát đạn.' },
  ruou: { name: 'Bình rượu', icon: '🍺', n: 6, note: 'Hồi 1 máu. Tự dùng khi sắp gục.' },
  quan: { name: 'Mở quán', icon: '🍻', n: 1, note: 'Mọi người hồi 1 máu.' },
  sungmay: { name: 'Súng máy', icon: '💥', n: 1, note: 'Bắn tất cả người khác.' },
  phuckich: { name: 'Phục kích', icon: '🏹', n: 2, note: 'Ai không bỏ lá Nổ súng thì mất 1 máu.' },
  thachdau: { name: 'Thách đấu', icon: '⚔️', n: 3, note: 'Thay nhau bỏ Nổ súng, ai hết trước mất 1 máu.' },
  xengua: { name: 'Xe ngựa', icon: '🐎', n: 2, note: 'Rút 2 lá.' },
  khobac: { name: 'Kho bạc', icon: '💰', n: 1, note: 'Rút 3 lá.' },
  chophien: { name: 'Chợ phiên', icon: '🛒', n: 2, note: 'Lật bài, mỗi người chọn một lá.' },
  moctui: { name: 'Móc túi', icon: '🤏', n: 4, note: 'Lấy một lá của người cách 1.' },
  phada: { name: 'Phá đám', icon: '🧨', n: 4, note: 'Bắt một người bỏ một lá.' },
  lienthanh: { name: 'Liên thanh', icon: '⚡', n: 2, gear: true, range: 1, note: 'Súng tầm 1, bắn bao nhiêu phát cũng được.' },
  sung2: { name: 'Súng tầm 2', icon: '🔧', n: 3, gear: true, range: 2, note: 'Tầm bắn 2.' },
  sung3: { name: 'Súng tầm 3', icon: '🔫', n: 1, gear: true, range: 3, note: 'Tầm bắn 3.' },
  sung4: { name: 'Súng tầm 4', icon: '🔩', n: 1, gear: true, range: 4, note: 'Tầm bắn 4.' },
  sung5: { name: 'Súng tầm 5', icon: '🎯', n: 1, gear: true, range: 5, note: 'Tầm bắn 5.' },
  thung: { name: 'Thùng gỗ', icon: '🛢️', n: 2, gear: true, note: 'Bị bắn thì lật bài, ra ♥ là né.' },
  ongngam: { name: 'Ống ngắm', icon: '🔭', n: 1, gear: true, note: 'Thấy người khác gần hơn 1.' },
  nguahoang: { name: 'Ngựa hoang', icon: '🐴', n: 2, gear: true, note: 'Người khác thấy bạn xa hơn 1.' },
  traigiam: { name: 'Trại giam', icon: '⛓️', n: 3, gear: true, note: 'Đặt lên người khác (trừ Cảnh trưởng). Không lật được ♥ thì mất lượt.' },
  thuocno: { name: 'Thuốc nổ', icon: '🕯️', n: 1, gear: true, note: 'Chuyền vòng. Lật ♠ 2–9 thì nổ, mất 3 máu.' },
};

export const DECK: Kind[] = (Object.keys(CARDS) as Kind[]).flatMap((k) => Array<Kind>(CARDS[k].n).fill(k));

export const HEROES = [
  { name: 'Gã Lì', life: 4, note: 'Mất máu nào rút 1 lá.' },
  { name: 'Bà Trùm', life: 3, note: 'Bị ai làm mất máu thì lấy 1 lá của người đó.' },
  { name: 'Thợ Đóng Thùng', life: 4, note: 'Luôn có sẵn Thùng gỗ.' },
  { name: 'Tay Lẹ', life: 4, note: 'Dùng Nổ súng thay Né và ngược lại.' },
  { name: 'Cuồng Súng', life: 4, note: 'Nổ súng bao nhiêu lần cũng được.' },
  { name: 'Xạ Thủ', life: 4, note: 'Phải 2 lá Né mới đỡ được đạn của người này.' },
  { name: 'Cô Tay Trắng', life: 4, note: 'Hết bài trên tay là rút ngay 1 lá.' },
  { name: 'Bóng Ma', life: 3, note: 'Người khác thấy mình xa hơn 1.' },
  { name: 'Diều Hâu', life: 4, note: 'Thấy người khác gần hơn 1.' },
  { name: 'Kền Kền', life: 4, note: 'Lấy hết bài của người vừa gục.' },
  { name: 'Thầy Lang', life: 4, note: 'Bỏ 2 lá để hồi 1 máu.' },
] as const;
export const LI = 0, TRUM = 1, THUNG = 2, LE = 3, CUONG = 4, XA = 5, TRANG = 6, MA = 7, HAU = 8, KEN = 9, LANG = 10;
