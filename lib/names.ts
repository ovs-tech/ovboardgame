import { t } from './i18n';
// Tên người chơi trong phòng, xếp theo ghế. Chơi một máy thì để trống, gọi theo số.
let names: string[] = [];

export const setNames = (next: string[]) => { names = next; };
export const named = (seat: number, fallback: string) => names[seat] || fallback;
export const who = (seat: number) => named(seat, t('person', { n: seat + 1 }));
export const cleanName = (name: unknown) => (typeof name === 'string' ? name.replace(/\s+/g, ' ').trim().slice(0, 12).trim() : '');
