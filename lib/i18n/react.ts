'use client';
// Ngôn ngữ đang chọn, lưu trong localStorage. Máy chủ và lần vẽ đầu luôn là tiếng Việt,
// rồi chuyển sang ngôn ngữ đã chọn ngay sau khi trang gắn vào, để HTML tĩnh khớp với bản vẽ đầu.
import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { translate, trIn, type Key, type Vars } from '.';
import { detectLang, LANG_KEY, setCurrentLang, type Lang } from './lang';

const watchers = new Set<() => void>();
const subscribe = (w: () => void) => { watchers.add(w); return () => { watchers.delete(w); }; };

let cached: Lang | null = null;
const snapshot = () => (cached ??= detectLang());

// `t()` (cho chỗ không dùng hook, vd `who`) đúng ngôn ngữ ngay từ khi tải mã ở trình duyệt.
if (typeof window !== 'undefined') setCurrentLang(snapshot());

function apply(lang: Lang) {
  setCurrentLang(lang);
  document.documentElement.lang = lang;
}

export function chooseLang(lang: Lang) {
  localStorage.setItem(LANG_KEY, lang);
  cached = lang;
  apply(lang);
  watchers.forEach((w) => w());
  // Chữ cố định đầu module của các game đã tải sẽ không đổi theo, nên tải lại cho chắc.
  location.reload();
}

export const useLang = (): Lang => useSyncExternalStore(subscribe, snapshot, () => 'vi');

/** Hàm dịch gắn với ngôn ngữ đang chọn; component vẽ lại khi đổi ngôn ngữ. */
export function useT() {
  const lang = useLang();
  return useCallback((key: Key, vars?: Vars) => translate(lang, key, vars), [lang]);
}

/** `tr` cho chữ hiện ngay ở lần vẽ đầu: lần đó giữ tiếng Việt để khớp HTML tĩnh. */
export function useTr() {
  const lang = useLang();
  // Không đọc ngôn ngữ toàn cục: lúc hydrate, LangSync còn tạm đặt nó là tiếng Việt.
  return useCallback((key: string) => trIn(lang, key), [lang]);
}

/** Đặt trong layout: đồng bộ `<html lang>` và ngôn ngữ cho các hàm không dùng hook. */
export function LangSync() {
  const lang = useLang();
  useEffect(() => apply(lang), [lang]);
  return null;
}
