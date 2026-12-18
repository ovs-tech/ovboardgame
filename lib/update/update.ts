// Kiểm tra bản mới: so phiên bản của trang đang chạy với phiên bản ghi trong sw.js trên mạng.
// Không nhìn vào tên cache trên máy: cache được tạo ngay khi bản mới bắt đầu tải, kể cả khi tải dở hay lỗi.
export const CACHE_PREFIX = 'ovbg-';

/** Lấy phiên bản trong nội dung sw.js do `scripts/make-sw.mjs` sinh ra. */
export function versionOf(sw: string): string | null {
  return /const VERSION = '([^']+)'/.exec(sw)?.[1] ?? null;
}

export type Result = 'latest' | 'newer' | 'offline' | 'dev';

export async function checkUpdate(): Promise<Result> {
  if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator) || !('caches' in window)) return 'dev';
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/sw.js?t=${Date.now()}`, { cache: 'no-store' });
    const remote = res.ok ? versionOf(await res.text()) : null;
    if (!remote) return 'offline';
    return remote === process.env.NEXT_PUBLIC_VERSION ? 'latest' : 'newer';
  } catch {
    return 'offline';
  }
}

/** Xoá cache, gỡ service worker rồi tải lại để lấy bản mới nhất. Ván đang chơi đã lưu trong localStorage nên không mất. */
export async function forceUpdate(): Promise<void> {
  try {
    const regs = await navigator.serviceWorker.getRegistrations();
    await Promise.all(regs.map((r) => r.unregister()));
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX)).map((k) => caches.delete(k)));
  } finally {
    location.reload();
  }
}
