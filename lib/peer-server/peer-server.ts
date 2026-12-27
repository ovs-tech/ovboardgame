// Máy chủ của phòng nhiều máy: máy chủ bắt tay PeerJS và máy chủ ICE (STUN/TURN). Mặc định nằm trong app;
// Firebase Remote Config (`lib/firebase.ts`, tham số `peer_server`, `ice_servers`) đổi được từ xa, bản tải về được nhớ trong máy.
export const DEFAULT_PEER_SERVER = 'https://ov-peerjs-server.onrender.com';
export const PEER_PARAM = 'peer_server';
export const ICE_PARAM = 'ice_servers';
/** Chỉ STUN, không dùng mặc định của thư viện PeerJS (có TURN công cộng của peerjs.com). */
export const DEFAULT_ICE_SERVERS: RTCIceServer[] = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun.cloudflare.com:3478' },
];

const KEY = 'ovbg.peer';
const ICE_KEY = 'ovbg.ice';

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

/**
 * Mảng JSON theo dạng `RTCIceServer`. Một mục sai là bỏ cả danh sách (trả `null`), vì `RTCPeerConnection`
 * ném lỗi với mục sai và phòng sẽ không nối được.
 */
export function parseIceServers(raw: unknown): RTCIceServer[] | null {
  if (typeof raw !== 'string') return null;
  let list: unknown;
  try {
    list = JSON.parse(raw);
  } catch {
    return null;
  }
  const valid = (entry: unknown) => {
    const { urls, username, credential } = (entry ?? {}) as Record<string, unknown>;
    const all: unknown[] = Array.isArray(urls) ? urls : [urls];
    return all.length > 0 && all.every((url) => typeof url === 'string'
      && /^(stun|turns?):[\w.-]+(:\d{1,5})?(\?transport=(udp|tcp))?$/.test(url)
      && (url.startsWith('stun:') || (!!username && typeof username === 'string' && !!credential && typeof credential === 'string')));
  };
  return Array.isArray(list) && list.length > 0 && list.every(valid) ? list as RTCIceServer[] : null;
}

const fallback = parsePeerServer(DEFAULT_PEER_SERVER)!;
let current = fallback;
let ice = DEFAULT_ICE_SERVERS;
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

/** Như `applyPeerServer`, cho danh sách STUN/TURN. */
export function applyIceServers(raw: unknown, remember = false) {
  const next = parseIceServers(raw);
  ice = next ?? DEFAULT_ICE_SERVERS;
  if (!remember) return;
  try {
    if (next) localStorage.setItem(ICE_KEY, String(raw));
    else localStorage.removeItem(ICE_KEY);
  } catch { /* đầy bộ nhớ */ }
}

export function loadRememberedPeerServer() {
  try {
    applyPeerServer(localStorage.getItem(KEY));
    applyIceServers(localStorage.getItem(ICE_KEY));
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
  return { ...current, config: { iceServers: ice, sdpSemantics: 'unified-plan' } };
}
