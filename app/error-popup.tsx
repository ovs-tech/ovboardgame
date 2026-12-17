'use client';
// Cách duy nhất để báo lỗi trong app: hộp nổi có tên lỗi, lời giải thích và nút mở hướng dẫn sửa.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useT } from '../lib/i18n/react';
import { Help, type Topic } from './help';
import './error-popup.css';

/** `<dialog>` modal nằm ở lớp trên cùng, nên nổi trên cả các hộp thoại đang mở (quản lý phòng, máy quét). */
export function Layer({ label, className = '', onClose, children }: { label: string; className?: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!ref.current!.open) ref.current!.showModal(); }, []);
  return (
    <dialog ref={ref} className={`layer ${className}`} aria-label={label}
      // Đóng bằng state để Esc và nút bấm đi cùng một đường; chặn sự kiện khỏi nổi lên hộp thoại bên ngoài.
      onCancel={(e) => { e.preventDefault(); e.stopPropagation(); onClose(); }}
      onClose={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      {children}
    </dialog>
  );
}

/** Sổ sửa lỗi mở ở lớp trên cùng. `topic` bỏ trống thì mở mục lục. */
export function HelpLayer({ topic, onClose }: { topic?: Topic; onClose: () => void }) {
  const t = useT();
  return (
    <Layer label={t('help.title')} onClose={onClose}>
      <Help topic={topic} onClose={onClose} />
    </Layer>
  );
}

export function ErrorPopup({ title, text, detail, topic, action, onClose }: {
  title: string;
  text: string;
  /** Câu báo nguyên văn của máy, hoặc đường link: chữ nhỏ, chọn chép được. */
  detail?: string;
  /** Chương của sổ sửa lỗi; không có thì không có nút hướng dẫn. */
  topic?: Topic;
  action?: { label: string; run: () => void };
  onClose: () => void;
}) {
  const t = useT();
  const [help, setHelp] = useState(false);
  if (help) return <HelpLayer topic={topic} onClose={() => setHelp(false)} />;
  return (
    <Layer label={title} className="err-layer" onClose={onClose}>
      <div className="err-card" role="alert">
        <svg className="err-icon" viewBox="0 0 24 24" aria-hidden><path d="M12 3 2 21h20zM12 10v5M12 18h.01" /></svg>
        <h2>{title}</h2>
        <p>{text}</p>
        {detail && <code>{detail}</code>}
        {topic && <button autoFocus className="primary-btn" onClick={() => setHelp(true)}>{t('help.open')}</button>}
        {action && <button className="primary-btn" onClick={action.run}>{action.label}</button>}
        <button className="outline-btn" onClick={onClose}>{t('err.close')}</button>
      </div>
    </Layer>
  );
}
