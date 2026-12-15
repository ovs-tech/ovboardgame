// Ngôn ngữ giao diện: danh sách, cách chọn và biến trạng thái hiện tại (không cần React).
export const LANGS = [
  { id: 'vi', name: 'Tiếng Việt' },
  { id: 'en', name: 'English' },
  { id: 'zh', name: '中文' },
  { id: 'ja', name: '日本語' },
] as const;

export type Lang = (typeof LANGS)[number]['id'];

export const LANG_KEY = 'ovbg.lang';
export const isLang = (v: unknown): v is Lang => LANGS.some((l) => l.id === v);

/** Đã lưu thì theo đã lưu, chưa thì theo ngôn ngữ của trình duyệt, không khớp thì tiếng Việt. */
export function pickLang(saved: string | null, browser: readonly string[] = []): Lang {
  if (isLang(saved)) return saved;
  for (const tag of browser) {
    const base = tag.toLowerCase().split('-')[0];
    if (isLang(base)) return base;
  }
  return 'vi';
}

/** Ngôn ngữ theo lưu trữ và trình duyệt; ở máy chủ (lúc dựng trang tĩnh) luôn là tiếng Việt. */
export function detectLang(): Lang {
  // Chạy test với ngôn ngữ khác: OVBG_LANG=en pnpm test
  if (typeof window === 'undefined') {
    const forced = typeof process !== 'undefined' ? process.env.OVBG_LANG : undefined;
    return isLang(forced) ? forced : 'vi';
  }
  try {
    return pickLang(localStorage.getItem(LANG_KEY), navigator.languages ?? [navigator.language]);
  } catch {
    return 'vi';
  }
}

// Đặt ngay khi tải mã, để chữ cố định ở đầu module (bảng lá bài, vai trò...) cũng đúng ngôn ngữ.
// Đổi ngôn ngữ thì tải lại trang (xem chooseLang).
let current: Lang = detectLang();
export const getLang = () => current;
export const setCurrentLang = (lang: Lang) => { current = lang; };
