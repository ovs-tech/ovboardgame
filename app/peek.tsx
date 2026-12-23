'use client';
// Bài riêng trên máy chung: úp cho tới khi chủ bài chạm vào xem. Và lá bài chữ + hình dùng cho các game tự làm.
import { icons } from './goods';
import { tr } from '../lib/i18n';
import { useContext, useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { CardAsk, type CardDoc } from './card-info';
import { Private } from './table';

/** `turnKey` đổi thì úp lại. */
export function Peek({ label = tr('Chạm để xem bài'), turnKey, children }: { label?: string; turnKey: unknown; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [turnKey]);
  if (useContext(Private)) return <>{children}</>;
  if (!open) return <button className="big small" onClick={() => setOpen(true)}>{label}</button>;
  return (
    <>
      {children}
      <button className="link" onClick={() => setOpen(false)}>{tr('Úp lại')}</button>
    </>
  );
}

export function Face({ icon, title, color = '#fff', picked, info, onClick }: {
  icon?: ReactNode;
  title?: ReactNode;
  color?: string;
  picked?: boolean;
  /** Có công dụng thì góc lá thêm dấu ?. */
  info?: CardDoc;
  onClick?: () => void;
}) {
  const card = (
    <button className="face-card" style={{ '--tint': color } as CSSProperties} aria-pressed={picked} disabled={!onClick} onClick={onClick}>
      {icon !== undefined && <b>{icon}</b>}
      {title !== undefined && <span>{icons(title)}</span>}
    </button>
  );
  return info ? <span className="card-wrap">{card}<CardAsk doc={info} /></span> : card;
}
