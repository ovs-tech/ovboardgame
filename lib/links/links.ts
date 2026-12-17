// Liên kết cộng đồng và ủng hộ. Giá trị mặc định nằm trong app; Firebase Remote Config (`lib/firebase.ts`)
// ghi đè từ xa, bản tải về được nhớ trong máy để lần mở sau (kể cả offline) dùng luôn.
import { useSyncExternalStore } from 'react';

export const DEFAULT_LINKS = {
  discord: 'https://discord.gg/bruXmHj6Ex', // ponytail: đổi sang link mời discord.gg/... để người mới vào được
  itch: 'https://ovstudio.itch.io/',
  kofi: 'https://ko-fi.com/laivu',
};
export type LinkName = keyof typeof DEFAULT_LINKS;
export type Links = Record<LinkName, string>;

/** Tên tham số trên Remote Config: `link_discord`, `link_itch`, `link_kofi`. Để trống là dùng mặc định. */
export const linkParam = (name: LinkName) => `link_${name}`;

const KEY = 'ovbg.links';

/** Chỉ nhận địa chỉ https hợp lệ: cấu hình từ xa không được đưa người chơi sang `javascript:` hay trang không mã hoá. */
export function cleanLinks(raw: unknown): Partial<Links> {
  const out: Partial<Links> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const name of Object.keys(DEFAULT_LINKS) as LinkName[]) {
    const value = (raw as Record<string, unknown>)[name];
    if (typeof value !== 'string') continue;
    try {
      const url = new URL(value.trim());
      if (url.protocol === 'https:') out[name] = url.href;
    } catch {
      // không phải địa chỉ: bỏ qua
    }
  }
  return out;
}

let current: Links = DEFAULT_LINKS;
const listeners = new Set<() => void>();

/** Áp giá trị từ xa (hoặc bản đã nhớ) lên mặc định; tham số thiếu hoặc sai thì giữ mặc định. */
export function applyLinks(remote: unknown, remember = false) {
  const next = { ...DEFAULT_LINKS, ...cleanLinks(remote) };
  if (remember) {
    try { localStorage.setItem(KEY, JSON.stringify(cleanLinks(remote))); } catch { /* đầy bộ nhớ */ }
  }
  if (LINK_NAMES.every((n) => next[n] === current[n])) return;
  current = next;
  listeners.forEach((l) => l());
}

const LINK_NAMES = Object.keys(DEFAULT_LINKS) as LinkName[];

/** Nạp bản đã nhớ từ lần trước. */
export function loadRememberedLinks() {
  try {
    applyLinks(JSON.parse(localStorage.getItem(KEY) ?? 'null'));
  } catch {
    // hỏng thì dùng mặc định
  }
}

/** Lần vẽ đầu luôn là mặc định để khớp HTML tĩnh, rồi mới chuyển sang giá trị từ xa. */
export const useLinks = () =>
  useSyncExternalStore((cb) => { listeners.add(cb); return () => { listeners.delete(cb); }; }, () => current, () => DEFAULT_LINKS);
