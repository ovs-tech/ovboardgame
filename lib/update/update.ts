// Kiểm tra bản mới: so tên cache của service worker đang chạy với sw.js trên mạng (tên đổi theo nội dung mỗi release).
export const CACHE_PREFIX = 'ovbg-';

/** Lấy tên cache trong nội dung sw.js do `scripts/make-sw.mjs` sinh ra. */
export function cacheOf(sw: string): string | null {
  return /const CACHE = '(ovbg-[^']+)'/.exec(sw)?.[1] ?? null;
}

export type Found = 'latest' | 'newer' | 'dev';

/** `running`: các cache hiện có trên máy; `remote`: tên cache trong sw.js mới tải. */
export function compare(running: string[], remote: string | null): Found {
  if (!remote) return 'dev';
  return running.includes(remote) ? 'latest' : 'newer';
}

export type Result = Found | 'offline';

export async function checkUpdate(): Promise<Result> {
  if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator) || !('caches' in window)) return 'dev';
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/sw.js?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return 'offline';
    const running = (await caches.keys()).filter((k) => k.startsWith(CACHE_PREFIX));
    return compare(running, cacheOf(await res.text()));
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
