// Thứ tự hộp trên kệ: game mới thêm đứng đầu và có nhãn "mới".

/** Số ngày một game còn được coi là mới. */
export const NEW_DAYS = 30;

export const isNew = (added: string | undefined, now: Date) =>
  !!added && now.getTime() - Date.parse(added) < NEW_DAYS * 86_400_000;

/** Game mới lên đầu (mới nhất trước), còn lại giữ nguyên thứ tự. */
export function newFirst<T extends { added?: string }>(games: readonly T[], now: Date): T[] {
  const rank = (g: T) => (isNew(g.added, now) ? Date.parse(g.added!) : 0);
  return [...games].sort((a, b) => rank(b) - rank(a));
}

export type Show = 'all' | 'fav' | 'open';
export type Sort = 'new' | 'recent';
/** Cách xếp kệ của máy này: lọc, thứ tự và các hộp đã ghim (yêu thích). */
export interface View { show: Show; sort: Sort; fav: string[] }
export const DEFAULT_VIEW: View = { show: 'all', sort: 'new', fav: [] };

const KEY = 'ovbg.shelf';

export function readView(): View {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null') ?? {};
    return {
      show: ['all', 'fav', 'open'].includes(v.show) ? v.show : DEFAULT_VIEW.show,
      sort: ['new', 'recent'].includes(v.sort) ? v.sort : DEFAULT_VIEW.sort,
      fav: Array.isArray(v.fav) ? v.fav.filter((s: unknown) => typeof s === 'string') : [],
    };
  } catch {
    return DEFAULT_VIEW;
  }
}

export const saveView = (v: View) => localStorage.setItem(KEY, JSON.stringify(v));

export const toggleFav = (v: View, slug: string): View =>
  ({ ...v, fav: v.fav.includes(slug) ? v.fav.filter((s) => s !== slug) : [...v.fav, slug] });

/** Lọc đã đổi so với mặc định (để hiện chấm trên nút lọc). */
export const filtered = (v: View) => v.show !== DEFAULT_VIEW.show || v.sort !== DEFAULT_VIEW.sort;

/**
 * Thứ tự hộp trên kệ. `last`: lần chơi gần nhất của từng game (ms), `open`: game đang có ván dở.
 * Xem tất cả thì hộp yêu thích được ghim lên đầu; hai kiểu xếp đều giữ nguyên thứ tự khi bằng nhau.
 */
export function arrange<T extends { slug: string; added?: string }>(
  games: readonly T[], now: Date, view: View, last: Record<string, number>, open: ReadonlySet<string>,
): T[] {
  let list = newFirst(games, now);
  if (view.sort === 'recent') list = list.sort((a, b) => (last[b.slug] ?? 0) - (last[a.slug] ?? 0));
  if (view.show === 'fav') return list.filter((g) => view.fav.includes(g.slug));
  if (view.show === 'open') return list.filter((g) => open.has(g.slug));
  return [...list.filter((g) => view.fav.includes(g.slug)), ...list.filter((g) => !view.fav.includes(g.slug))];
}
