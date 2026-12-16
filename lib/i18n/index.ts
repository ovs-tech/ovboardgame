// Dịch chữ của khung ứng dụng. Không phụ thuộc React: dùng được trong luật, test và component.
import { createElement, Fragment } from 'react';
import { CATALOG } from './cat';
import { DICTS, type Key } from './dict';
import { GAME_TEXT } from './games';
import { getLang, type Lang } from './lang';

export type { Key } from './dict';
export { LANGS, LANG_KEY, getLang, isLang, pickLang, type Lang } from './lang';

export type Vars = Record<string, string | number>;

/** Thay `{tên}` bằng giá trị; khoá thiếu thì rơi về tiếng Việt. */
export function translate(lang: Lang, key: Key, vars?: Vars): string {
  const text = DICTS[lang][key] ?? DICTS.vi[key];
  return vars ? text.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : text;
}

const SLOT = { en: 0, zh: 1, ja: 2 } as const;

/** Câu gốc tiếng Việt sang `lang`; chưa có bản dịch thì giữ nguyên. */
export const trIn = (lang: Lang, key: string): string => (lang === 'vi' ? key : CATALOG.get(key)?.[SLOT[lang]] || key);

/**
 * Dịch chữ trong game. `key` là câu tiếng Việt gốc, chỗ biến viết `{0}`, `{1}`... rồi truyền giá trị theo thứ tự.
 * Câu chưa có bản dịch thì giữ tiếng Việt. Giá trị là phần tử React (không phải chữ) thì kết quả là một đoạn React.
 */
export function tr(key: string, ...args: unknown[]): string {
  const lang = getLang();
  const text = trIn(lang, key);
  if (!args.length) return text;
  const parts = text.split(/\{(\d+)\}/);
  if (!args.some((a) => typeof a === 'object' && a !== null)) {
    // `false` từ `điều kiện && chữ` là không có gì, như trong JSX.
    const text = (a: unknown) => (a === false ? '' : String(a ?? ''));
    return parts.map((p, i) => (i % 2 ? text(args[Number(p)]) : p)).join('');
  }
  return createElement(Fragment, null, ...parts.map((p, i) => (i % 2 ? createElement(Fragment, { key: i }, args[Number(p)] as never) : p))) as never;
}

/** Dịch theo ngôn ngữ đang chọn (cho chỗ không dùng được hook, vd `who`). */
export const t = (key: Key, vars?: Vars) => translate(getLang(), key, vars);

/** "10–30 phút" thành "10–30 min" ở ngôn ngữ khác. */
export const localTime = (lang: Lang, time: string) => time.replace('phút', translate(lang, 'unit.min'));

/** Tên và lời giới thiệu của hộp game theo ngôn ngữ; thiếu thì dùng tiếng Việt gốc. */
export function localGame<T extends { slug: string; name: string; about: string; time: string }>(lang: Lang, game: T): T {
  const words = lang === 'vi' ? undefined : GAME_TEXT[game.slug]?.[lang];
  return { ...game, ...words, time: lang === 'vi' ? game.time : localTime(lang, game.time) };
}
