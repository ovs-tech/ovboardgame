'use client';
// Đăng ký service worker và ép chuyển sang bản mới ngay khi có release.
import { useEffect } from 'react';

export function OfflineReady() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    const sw = navigator.serviceWorker;
    // Lần cài đầu cũng đổi controller nhưng không cần tải lại. Ván đang chơi đã lưu nên tải lại không mất.
    let controlled = !!sw.controller;
    const reload = () => {
      if (controlled) location.reload();
      controlled = true;
    };
    let check = () => {};
    const onVisible = () => { if (document.visibilityState === 'visible') check(); };
    sw.addEventListener('controllerchange', reload);
    document.addEventListener('visibilitychange', onVisible);
    // App cài trên màn hình chính có thể mở rất lâu: hỏi lại khi quay về và mỗi 30 phút.
    const timer = setInterval(() => check(), 30 * 60 * 1000);
    sw.register(`${process.env.NEXT_PUBLIC_BASE_PATH}/sw.js`, { updateViaCache: 'none' })
      .then((registration) => {
        check = () => { registration.update().catch(() => {}); }; // mất mạng thì thôi
        check();
      })
      .catch(() => {});
    return () => {
      clearInterval(timer);
      sw.removeEventListener('controllerchange', reload);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);
  return null;
}
