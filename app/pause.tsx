'use client';
// Menu tạm dừng: gom mọi nút chức năng vào một chỗ để bàn chơi không bị chiếm.
import { useState, useSyncExternalStore } from 'react';
import { useT } from '../lib/i18n/react';
import { dropMatch } from '../lib/shelf/unfinished';
import { saveKey } from './games';
import { PutAway, PutAwayChoice } from './session-report';

// Đang mở menu hay tờ hướng dẫn thì máy và các đồng hồ tự chạy đứng lại.
let paused = false;
const watchers = new Set<() => void>();
export const setPaused = (value: boolean) => {
  paused = value;
  watchers.forEach((w) => w());
};
const subscribe = (w: () => void) => { watchers.add(w); return () => { watchers.delete(w); }; };
export const usePaused = () => useSyncExternalStore(subscribe, () => paused, () => false);

export function PauseMenu({ slug, title, over, muted, room, extra, onMute, onGuide, onNew, onClose }: {
  slug: string;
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
  const t = useT();
  const [sure, setSure] = useState(false); // đã bấm "Ván mới" một lần khi ván còn dở
  return (
    <div className="pause-back" role="dialog" aria-modal="true" aria-label={t('pause.aria', { title })}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      // Chặn ở đây để phím không lọt xuống bàn cờ cá ngựa điều khiển bằng nút.
      onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Escape') onClose(); }}>
      <div className="pause-card">
        <h2>{title}</h2>
        <p>{t(over ? 'pause.over' : room ? 'pause.room' : 'pause.paused')}</p>
        <button className="pause-item primary-item" autoFocus onClick={onClose}>▶ {t(over ? 'pause.view' : 'pause.resume')}</button>
        <button className="pause-item" onClick={onGuide}>📖 {t('pause.guide')}</button>
        <button className="pause-item" aria-pressed={!muted} onClick={onMute}>{t(muted ? 'set.soundOff' : 'set.soundOn')}</button>
        {onNew && (
          <button className="pause-item" onClick={() => (over || sure ? onNew() : setSure(true))}>
            {sure ? `⚠️ ${t('pause.sure')}` : `🔄 ${t('pause.new')}`}
          </button>
        )}
        {extra}
        {/* Phòng không giữ được ván, hết ván thì chẳng còn gì để giữ: chỉ một nút cất. */}
        {over || room
          ? <PutAway className="pause-item">📦 {t('pause.put')}</PutAway>
          : <PutAwayChoice onDrop={() => dropMatch(saveKey(slug))} />}
      </div>
    </div>
  );
}
