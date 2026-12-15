'use client';
// Menu tạm dừng: gom mọi nút chức năng vào một chỗ để bàn chơi không bị chiếm.
import Link from 'next/link';
import { useState, useSyncExternalStore } from 'react';

// Đang mở menu hay tờ hướng dẫn thì máy và các đồng hồ tự chạy đứng lại.
let paused = false;
const watchers = new Set<() => void>();
export const setPaused = (value: boolean) => {
  paused = value;
  watchers.forEach((w) => w());
};
const subscribe = (w: () => void) => { watchers.add(w); return () => { watchers.delete(w); }; };
export const usePaused = () => useSyncExternalStore(subscribe, () => paused, () => false);

export function PauseMenu({ title, over, muted, room, extra, onMute, onGuide, onNew, onClose }: {
  title: string;
  over: boolean;
  muted: boolean;
  onMute: () => void;
  onGuide: () => void;
  /** Trong phòng chỉ máy chủ phòng mở được ván mới, lúc hết ván. */
  onNew?: () => void;
  onClose: () => void;
  /** Đang trong phòng: máy khác vẫn chơi, menu không làm ván đứng lại. */
  room?: boolean;
  /** Các mục riêng của phòng. */
  extra?: React.ReactNode;
}) {
  const [sure, setSure] = useState(false); // đã bấm "Ván mới" một lần khi ván còn dở
  return (
    <div className="pause-back" role="dialog" aria-modal="true" aria-label={`${title}: tạm dừng`}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      // Chặn ở đây để phím không lọt xuống bàn cờ cá ngựa điều khiển bằng nút.
      onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Escape') onClose(); }}>
      <div className="pause-card">
        <h2>{title}</h2>
        <p>{over ? 'Hết ván' : room ? 'Phòng đang chơi' : 'Đang tạm dừng'}</p>
        <button className="pause-item primary-item" autoFocus onClick={onClose}>▶ {over ? 'Xem bàn' : 'Chơi tiếp'}</button>
        <button className="pause-item" onClick={onGuide}>📖 Tờ hướng dẫn</button>
        <button className="pause-item" aria-pressed={!muted} onClick={onMute}>{muted ? '🔇 Âm thanh: tắt' : '🔊 Âm thanh: bật'}</button>
        {onNew && (
          <button className="pause-item" onClick={() => (over || sure ? onNew() : setSure(true))}>
            {sure ? '⚠️ Bấm lần nữa để bỏ ván này' : '🔄 Ván mới'}
          </button>
        )}
        {extra}
        <Link href="/" className="pause-item">📦 Cất hộp{!over && !room && <small>ván được giữ lại</small>}</Link>
      </div>
    </div>
  );
}
