// Mỗi game được điều khiển thế nào: kiểu chơi (cách ngồi quanh máy) và các thao tác tay.
// Thêm game mới thì thêm một dòng vào `GESTURES` (có test).

export type Mode = 'solo' | 'middle' | 'sides' | 'pass' | 'host' | 'rooms' | 'remote';
export type Gesture = 'tap' | 'drag' | 'shake' | 'squeeze' | 'swipe' | 'peek' | 'hold' | 'pull' | 'keys';

/** '0' là tắt hướng dẫn điều khiển lúc vào bàn (mặc định bật). */
export const INTRO_KEY = 'ovbg.intro';
/** Lựa chọn riêng của một game, đè lên cài đặt chung. */
export const introKey = (slug: string) => `${INTRO_KEY}.${slug}`;
export const introShown = (own: string | null, all: string | null) => (own ?? all) !== '0';

export const GESTURES: Record<string, Gesture[]> = {
  'ca-ngua': ['shake', 'drag'],
  'ti-phu': ['shake', 'drag'],
  'co-vua': ['drag'],
  'co-tuong': ['drag'],
  'tien-len': ['peek', 'swipe'],
  'bai-cao': ['squeeze'],
  'xi-lat': ['squeeze', 'tap'],
  phom: ['peek', 'swipe'],
  'mau-binh': ['peek', 'tap'],
  'cat-te': ['peek', 'swipe'],
  lieng: ['squeeze', 'tap'],
  'xi-to': ['squeeze', 'tap'],
  'ma-soi': ['hold', 'tap'],
  'noi-gian': ['hold', 'tap'],
  'o-an-quan': ['tap'],
  'lo-to': ['tap'],
  'rut-go': ['pull'],
  'sac-mau': ['peek', 'tap'],
  'bom-hen-gio': ['peek', 'tap'],
  'dau-sung': ['peek', 'tap'],
  'lat-gach': ['tap'],
  'tho-ngoc': ['tap'],
  'mat-danh': ['hold', 'tap'],
  'tranh-mong': ['tap'],
  'ghep-dat': ['tap'],
  'dao-hoang': ['peek', 'tap'],
  'ky-quan': ['peek', 'tap'],
  'mam-com': ['peek', 'tap'],
  'pho-cho': ['tap'],
  'giu-ai': ['peek', 'tap'],
  'mat-tham': ['peek', 'tap'],
  'tru-yeu': ['shake', 'tap'],
  caro: ['tap'],
  'ban-thuyen': ['peek', 'tap'],
  'thap-den': ['peek', 'tap'],
};

/** Game một máy phải chuyền tay vì có màn kín cho từng người. */
const PASS = ['noi-gian', 'tranh-mong'];

/** `humans`: số người thật ngồi quanh máy này. `layout`: kiểu ngồi người chơi tự chọn (cờ cá ngựa). */
export function modeOf(slug: string, { humans, room, layout }: { humans?: number; room?: boolean; layout?: string }): Mode {
  if (room) return 'rooms';
  if (layout === 'remote') return 'remote';
  if (slug === 'ma-soi') return 'host';
  if (humans === 1) return 'solo';
  if (PASS.includes(slug)) return 'pass';
  return layout === 'sides' ? 'sides' : 'middle';
}

export function gesturesOf(slug: string, mode: Mode): Gesture[] {
  if (mode === 'remote') return ['keys'];
  const all = GESTURES[slug] ?? ['tap'];
  if (mode !== 'rooms') return all;
  // Trong phòng mỗi máy một người: bài của mình mở sẵn, đội trưởng mật danh thấy sẵn sơ đồ.
  const open = slug === 'mat-danh' ? 'hold' : slug === 'mau-binh' ? null : 'peek';
  const rest = all.filter((g) => g !== open);
  return rest.length ? rest : ['tap'];
}
