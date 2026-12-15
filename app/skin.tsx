'use client';
// Cài đặt chung của cả tủ game: skin giao diện, hoạt cảnh, âm thanh.
import { useEffect, useState } from 'react';
import { isMuted, setMuted } from '../lib/feedback';
import { MOTION_KEY, pickSkin, saveSkin, SKIN_KEY, SKINS, type SkinId } from '../lib/skin/skin';

function apply(skin: SkinId, motion: boolean) {
  const root = document.documentElement.dataset;
  root.skin = skin;
  root.motion = motion ? 'on' : 'off';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', SKINS.find((s) => s.id === skin)!.color);
}

const motionOn = () => localStorage.getItem(MOTION_KEY) !== '0';

/** Đặt trong layout: tô lại màu thanh trạng thái theo skin sau khi trang đã dựng. */
export function SkinSync() {
  useEffect(() => apply(pickSkin(localStorage.getItem(SKIN_KEY)), motionOn()), []);
  return null;
}

export function Settings({ close }: { close: () => void }) {
  const [skin, setSkin] = useState(() => pickSkin(localStorage.getItem(SKIN_KEY)));
  const [motion, setMotion] = useState(motionOn);
  const [muted, setMutedState] = useState(isMuted);

  return (
    <div className="pause-back" role="dialog" aria-modal="true" aria-label="Cài đặt"
      onClick={(e) => { if (e.target === e.currentTarget) close(); }}
      onKeyDown={(e) => { if (e.key === 'Escape') close(); }}>
      <div className="pause-card">
        <h2>Cài đặt</h2>
        <p>Giao diện</p>
        {SKINS.toReversed().map((s) => (
          <button key={s.id} className="skin-pick" aria-pressed={skin === s.id}
            onClick={() => { localStorage.setItem(SKIN_KEY, saveSkin(s.id)); setSkin(s.id); apply(s.id, motion); }}>
            <i className={`skin-thumb thumb-${s.id}`} aria-hidden />
            <span><strong>{s.name}</strong><small>{s.about}</small></span>
          </button>
        ))}
        <button className="pause-item" aria-pressed={motion}
          onClick={() => { localStorage.setItem(MOTION_KEY, motion ? '0' : '1'); setMotion(!motion); apply(skin, !motion); }}>
          Hoạt cảnh nền: {motion ? 'bật' : 'tắt'}
        </button>
        <button className="pause-item" aria-pressed={!muted} onClick={() => { setMuted(!muted); setMutedState(!muted); }}>
          {muted ? '🔇 Âm thanh: tắt' : '🔊 Âm thanh: bật'}
        </button>
        <button className="pause-item primary-item" autoFocus onClick={close}>Xong</button>
      </div>
    </div>
  );
}
