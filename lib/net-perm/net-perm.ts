// Quyền "mạng cục bộ" (tìm máy ở gần) của trình duyệt, cho phòng nhiều máy.
// Chrome từ bản 142 có quyền này; WebRTC chưa bị chặn nhưng Google đã báo trước sẽ chặn.
// Safari không có quyền riêng cho trang web, chỉ có công tắc theo app trong cài đặt của iOS và macOS.

export type PermState = 'granted' | 'denied' | 'prompt' | 'unknown';
export interface Device {
  browser: 'chrome' | 'edge' | 'safari' | 'firefox' | 'other';
  os: 'ios' | 'android' | 'mac' | 'desktop';
}

export function deviceOf(ua: string, touches = 0): Device {
  // iPad đời mới tự xưng là Mac, phân biệt bằng màn cảm ứng.
  const os = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touches > 1) ? 'ios'
    : /Android/.test(ua) ? 'android' : /Macintosh/.test(ua) ? 'mac' : 'desktop';
  const browser = /Edg(e|A|iOS)?\//.test(ua) ? 'edge'
    : /Firefox\/|FxiOS\//.test(ua) ? 'firefox'
    : /Chrome\/|CriOS\//.test(ua) ? 'chrome'
    : /Safari\//.test(ua) ? 'safari' : 'other';
  return { browser, os };
}

/** Một bước hướng dẫn: hình nào, chữ nào trên hình (tên mục của trình duyệt, giữ tiếng Anh), khoá câu giải thích. */
export interface Step {
  art: 'bar' | 'list' | 'switch' | 'wifi';
  label: string;
  text: 'siteIcon' | 'allow' | 'reload' | 'settings' | 'privacy' | 'appOn' | 'sameWifi' | 'hotspot';
}

const WIFI: Step[] = [{ art: 'wifi', label: 'Wi-Fi', text: 'sameWifi' }, { art: 'wifi', label: 'Hotspot', text: 'hotspot' }];

export function stepsOf({ browser, os }: Device): Step[] {
  // iOS: quyền nằm ở cài đặt của máy, theo từng app. Safari không có trong danh sách đó.
  if (os === 'ios') {
    return browser === 'safari' ? WIFI : [
      { art: 'list', label: 'Privacy & Security', text: 'settings' },
      { art: 'list', label: 'Local Network', text: 'privacy' },
      { art: 'switch', label: browser === 'firefox' ? 'Firefox' : browser === 'edge' ? 'Edge' : 'Chrome', text: 'appOn' },
    ];
  }
  if (browser === 'safari' || browser === 'other') return WIFI;
  return [
    { art: 'bar', label: '', text: 'siteIcon' },
    { art: 'switch', label: 'Local network', text: 'allow' },
    { art: 'bar', label: '↻', text: 'reload' },
  ];
}

/** Địa chỉ trang cài đặt để dán vào thanh địa chỉ: trang web không tự mở được loại địa chỉ này. */
export function shortcutOf({ browser, os }: Device, origin: string): string | null {
  if (os === 'ios' || os === 'android') return null;
  if (browser === 'chrome' || browser === 'edge') return `${browser}://settings/content/siteDetails?site=${encodeURIComponent(origin)}`;
  return browser === 'firefox' ? 'about:preferences#privacy' : null;
}

export async function queryLocalNet(): Promise<PermState> {
  // Tên mới từ Chrome 145, tên cũ cho 142–144. Trình duyệt không biết tên thì ném lỗi.
  for (const name of ['local-network', 'local-network-access']) {
    try {
      return (await navigator.permissions.query({ name: name as PermissionName })).state;
    } catch {}
  }
  return 'unknown';
}

/** Địa chỉ hay gặp của bộ phát Wi-Fi và điểm phát sóng. */
const ROUTERS = ['192.168.1.1', '192.168.0.1', '192.168.31.1', '192.168.1.254', '192.168.2.1', '192.168.100.1', '192.168.88.1', '10.0.0.1', '10.0.0.138', '172.20.10.1', '192.168.43.1'];

/**
 * Xin quyền tìm máy ở gần. Web không có hàm xin thẳng: Chrome chỉ hỏi khi trang gọi tới một máy trong mạng
 * cục bộ, và chỉ hỏi sau khi máy đó trả lời, nên gọi thử các bộ phát Wi-Fi quen thuộc.
 * Vẫn là `prompt` sau khi gọi nghĩa là không địa chỉ nào trả lời, hoặc người dùng gạt hộp hỏi đi.
 */
export async function askLocalNet(): Promise<PermState> {
  if (await queryLocalNet() !== 'prompt') return queryLocalNet();
  await Promise.allSettled(ROUTERS.map((ip) => fetch(`http://${ip}/`, {
    mode: 'no-cors', // chỉ cần gọi tới, không đọc câu trả lời
    targetAddressSpace: 'local', // cho phép gọi http từ trang https
    signal: AbortSignal.timeout(30000),
  } as RequestInit)));
  return queryLocalNet();
}
