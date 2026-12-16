import { t } from './i18n';
// Tên người chơi trong phòng, xếp theo ghế. Chơi một máy thì để trống, gọi theo số.
let names: string[] = [];

export const setNames = (next: string[]) => { names = next; };
export const named = (seat: number, fallback: string) => names[seat] || fallback;
export const who = (seat: number) => named(seat, t('person', { n: seat + 1 }));
export const cleanName = (name: unknown) => (typeof name === 'string' ? name.replace(/\s+/g, ' ').trim().slice(0, 12).trim() : '');

/** Tên của máy này (cũng là tên chủ phòng / khách khi vào phòng), lưu trên máy. */
export const NAME_KEY = 'ovbg.ten';

// Đổi tên từ ngoài bàn (popup chào, Cài đặt): phòng và ván đang mở cần biết.
const nameWatchers = new Set<(name: string) => void>();
export const onName = (watch: (name: string) => void) => { nameWatchers.add(watch); return () => { nameWatchers.delete(watch); }; };
export function saveName(value: string) {
  const name = cleanName(value);
  localStorage.setItem(NAME_KEY, name);
  nameWatchers.forEach((w) => w(name));
}

/** Tên tự đặt cho máy chơi: lấy từ kho tên theo ngôn ngữ, mỗi ván một thứ tự riêng nhưng không đổi khi tải lại. */
export function botName(seed: string, nth: number) {
  const pool = t('names.pool').split('|');
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const stride = [1, 3, 7, 9, 11, 13, 17, 19][h % 8]!; // nguyên tố cùng nhau với 20 nên không trùng tên
  const at = (h + stride * nth) % pool.length;
  return pool[at]! + (nth >= pool.length ? ` ${Math.floor(nth / pool.length) + 1}` : '');
}

/**
 * Tên từng ghế của một ván một máy. Tên tự sửa thắng; ghế máy thì tự đặt tên; ghế người để trống (gọi theo số),
 * riêng ghế 1 dùng tên đã lưu của máy này.
 */
export function seatNames(seed: string, numPlayers: number, bots: number, own: readonly string[], mine: string) {
  const firstBot = numPlayers - Math.min(bots, numPlayers - 1);
  return Array.from({ length: numPlayers }, (_, seat) =>
    cleanName(own[seat]) || (seat >= firstBot ? botName(seed, seat - firstBot) : seat === 0 ? cleanName(mine) : ''));
}
