// Máy chủ bắt tay PeerJS của phòng nhiều máy. Mặc định nằm trong app; Firebase Remote Config (`lib/firebase.ts`,
// tham số `peer_server`) đổi được từ xa, bản tải về được nhớ trong máy.
export const DEFAULT_PEER_SERVER = 'https://ov-peerjs-server.onrender.com';
export const PEER_PARAM = 'peer_server';

const KEY = 'ovbg.peer';

/** Tuỳ chọn cho `new Peer`. Chỉ nhận https; địa chỉ không có đường dẫn thì dùng `/peerjs`. Sai thì trả `null`. */
export function parsePeerServer(raw: unknown) {
  if (typeof raw !== 'string') return null;
  try {
    const url = new URL(raw.trim());
    if (url.protocol !== 'https:') return null;
    return {
      host: url.hostname,
      port: Number(url.port) || 443,
      path: url.pathname === '/' ? '/peerjs' : url.pathname,
      secure: true,
    };
  } catch {
    return null;
  }
}

const fallback = parsePeerServer(DEFAULT_PEER_SERVER)!;
let current = fallback;
let loading: Promise<unknown> = Promise.resolve();

/** Áp giá trị từ xa (hoặc bản đã nhớ); trống hay sai thì về mặc định. */
export function applyPeerServer(raw: unknown, remember = false) {
  const next = parsePeerServer(raw);
  current = next ?? fallback;
  if (!remember) return;
  try {
    if (next) localStorage.setItem(KEY, String(raw));
    else localStorage.removeItem(KEY);
  } catch { /* đầy bộ nhớ */ }
}

export function loadRememberedPeerServer() {
  try {
    applyPeerServer(localStorage.getItem(KEY));
  } catch {
    // không đọc được thì dùng mặc định
  }
}

/** Lượt tải Remote Config đang chạy. */
export function waitForPeerServer(load: Promise<unknown>) {
  loading = load;
}

/**
 * Máy chủ phòng và máy khách phải dùng chung một máy chủ bắt tay, mà link mời thường mở trên máy chưa kịp
 * tải cấu hình: đợi Remote Config, quá `ms` thì dùng bản đang có.
 */
export async function peerServer(ms = 3000) {
  await Promise.race([loading, new Promise((done) => setTimeout(done, ms))]);
  return current;
}
