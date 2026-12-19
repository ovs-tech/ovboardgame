// Kiểm tra bản mới: so phiên bản của trang đang chạy với phiên bản ghi trong sw.js trên mạng.
// Không nhìn vào tên cache trên máy: cache được tạo ngay khi bản mới bắt đầu tải, kể cả khi tải dở hay lỗi.

/** Lấy phiên bản trong nội dung sw.js do `scripts/make-sw.mjs` sinh ra. */
export function versionOf(sw: string): string | null {
  return /const VERSION = '([^']+)'/.exec(sw)?.[1] ?? null;
}

export type Result = 'latest' | 'newer' | 'offline' | 'dev';

export async function checkUpdate(): Promise<Result> {
  if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return 'dev';
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/sw.js?t=${Date.now()}`, { cache: 'no-store' });
    const remote = res.ok ? versionOf(await res.text()) : null;
    if (!remote) return 'offline';
    return remote === process.env.NEXT_PUBLIC_VERSION ? 'latest' : 'newer';
  } catch {
    return 'offline';
  }
}

/**
 * Bảo service worker tải bản mới và tải lại trang khi xong. Trả về false nếu tải không được;
 * cache đang dùng không bị đụng tới nên vẫn chơi offline được. Ván đang chơi đã lưu trong localStorage.
 */
export async function applyUpdate(): Promise<boolean> {
  try {
    const registration = await navigator.serviceWorker.getRegistration();
    if (!registration) { location.reload(); return true; }
    await registration.update();
    const worker = registration.installing ?? registration.waiting;
    // Không có gì để tải: bản mới đã cài sẵn, chỉ trang này còn cũ.
    if (worker) {
      const ok = await new Promise<boolean>((done) => {
        const look = () => {
          if (worker.state === 'activated') done(true);
          if (worker.state === 'redundant') done(false);
        };
        worker.addEventListener('statechange', look);
        look();
      });
      if (!ok) return false;
    }
    location.reload();
    return true;
  } catch {
    return false;
  }
}
