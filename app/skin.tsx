'use client';
// Áp skin và các tuỳ chọn hiển thị đã lưu lên trang. Màn chỉnh ở ./settings.
import { useEffect } from 'react';
import { FX_KEY, MOTION_KEY, pickSkin, SKIN_KEY, SKINS, type SkinId } from '../lib/skin/skin';

export function applyLook(skin: SkinId, motion: boolean) {
  const root = document.documentElement.dataset;
  root.skin = skin;
  root.motion = motion ? 'on' : 'off';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', SKINS.find((s) => s.id === skin)!.color);
}

export const fxOn = () => localStorage.getItem(FX_KEY) === '1';
export function setFx(on: boolean) {
  localStorage.setItem(FX_KEY, on ? '1' : '0');
  if (on) document.documentElement.dataset.fx = 'on';
  else delete document.documentElement.dataset.fx;
}

export const motionOn = () => localStorage.getItem(MOTION_KEY) !== '0';

/** Đặt trong layout: tô lại màu thanh trạng thái theo skin sau khi trang đã dựng. */
export function SkinSync() {
  useEffect(() => applyLook(pickSkin(localStorage.getItem(SKIN_KEY)), motionOn()), []);
  return null;
}
