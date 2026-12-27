// Firebase (chỉ Analytics). Cấu hình lấy từ biến môi trường, xem .env.example; thiếu thì tắt hẳn.
// Next chỉ nhúng được biến NEXT_PUBLIC_* khi viết đủ tên, đừng đọc qua vòng lặp hay destructure.
import { initializeApp, type FirebaseApp } from 'firebase/app';
import { initializeAnalytics, isSupported, logEvent, type Analytics } from 'firebase/analytics';
import { cleanUrl } from './share/clean-url';
import { applyLinks, DEFAULT_LINKS, linkParam, loadRememberedLinks, type LinkName } from './links/links';
import { applyIceServers, applyPeerServer, ICE_PARAM, loadRememberedPeerServer, PEER_PARAM, waitForPeerServer } from './peer-server/peer-server';

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// Địa chỉ gửi cho Analytics, đã cắt phần sau `?`.
let page = '';
let analytics: Analytics | undefined;

/**
 * Ghi đè địa chỉ gtag.js tự đọc từ trình duyệt. Phải là lệnh `set`: Firebase gửi `config` kèm
 * `update: true` nên tham số trong đó bị bỏ qua. gtag.js chỉ nhận đối tượng `arguments`, không nhận mảng.
 */
function setPage(_command: 'set', _params: { page_location: string; page_referrer: string }) {
  const w = window as { dataLayer?: unknown[] };
  (w.dataLayer ??= []).push(arguments);
}

/** Gọi khi app chuyển trang mà không tải lại, trước khi địa chỉ trên trình duyệt đổi. */
export function trackPage(url: string) {
  if (!page) return;
  const from = page;
  page = cleanUrl(url, location.href);
  setPage('set', { page_location: page, page_referrer: from });
  // Property không tự đo chuyển trang trong app, nên tự gửi. Nếu bật "Page changes based on browser
  // history events" trong Google Analytics thì bỏ dòng này, không thì đếm hai lần.
  if (analytics && page !== from) logEvent(analytics, 'page_view');
}

let app: FirebaseApp | undefined;
const firebaseApp = () => (app ??= initializeApp(config));

/**
 * Remote Config: chỉnh từ xa các liên kết cộng đồng và ủng hộ (`link_discord`, `link_itch`, `link_kofi`)
 * và máy chủ của phòng nhiều máy: bắt tay (`peer_server`), STUN/TURN (`ice_servers`).
 * Chạy cả khi dev; thiếu cấu hình hoặc mất mạng thì giữ bản đã nhớ, rồi tới mặc định trong app.
 */
function startRemoteConfig() {
  loadRememberedLinks();
  loadRememberedPeerServer();
  if (!config.apiKey || !config.appId || !config.projectId) return;
  const load = import('firebase/remote-config')
    .then(async ({ getRemoteConfig, fetchAndActivate, getString }) => {
      const rc = getRemoteConfig(firebaseApp());
      rc.settings.minimumFetchIntervalMillis = process.env.NODE_ENV === 'production' ? 3_600_000 : 0;
      rc.defaultConfig = Object.fromEntries((Object.keys(DEFAULT_LINKS) as LinkName[]).map((n) => [linkParam(n), '']));
      rc.defaultConfig[PEER_PARAM] = '';
      rc.defaultConfig[ICE_PARAM] = '';
      await fetchAndActivate(rc);
      const names = Object.keys(DEFAULT_LINKS) as LinkName[];
      applyLinks(Object.fromEntries(names.map((n) => [n, getString(rc, linkParam(n))])), true);
      applyPeerServer(getString(rc, PEER_PARAM), true);
      applyIceServers(getString(rc, ICE_PARAM), true);
    })
    .catch(() => {});
  waitForPeerServer(load);
}

export function startFirebase() {
  startRemoteConfig();
  // Chạy dev thì không gửi số liệu.
  if (process.env.NODE_ENV !== 'production' || !config.apiKey || !config.appId || !config.measurementId) return;
  page = cleanUrl(location.href);
  // Đặt trước khi nạp gtag.js, để ngay sự kiện đầu tiên đã dùng địa chỉ sạch.
  setPage('set', { page_location: page, page_referrer: cleanUrl(document.referrer) });
  // Trình duyệt chặn cookie hoặc không có IndexedDB thì bỏ qua, game vẫn chạy.
  isSupported()
    .then((ok) => { if (ok) analytics = initializeAnalytics(firebaseApp()); })
    .catch(() => {});
}
