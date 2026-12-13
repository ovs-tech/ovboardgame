'use client';
// Bài riêng trên máy chung: úp cho tới khi chủ bài chạm vào xem. Và lá bài chữ + hình dùng cho các game tự làm.
import { useContext, useEffect, useState, type ReactNode } from 'react';
import { Private } from './table';

/** `turnKey` đổi thì úp lại. */
export function Peek({ label = 'Chạm để xem bài', turnKey, children }: { label?: string; turnKey: unknown; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [turnKey]);
  if (useContext(Private)) return <>{children}</>;
  if (!open) return <button className="big small" onClick={() => setOpen(true)}>{label}</button>;
  return (
    <>
      {children}
      <button className="link" onClick={() => setOpen(false)}>Úp lại</button>
    </>
  );
}

export function Face({ icon, title, color = '#fff', picked, onClick }: {
  icon?: ReactNode;
  title?: ReactNode;
  color?: string;
  picked?: boolean;
  onClick?: () => void;
}) {
  return (
    <button className="face-card" style={{ background: color }} aria-pressed={picked} disabled={!onClick} onClick={onClick}>
      {icon !== undefined && <b>{icon}</b>}
      {title !== undefined && <span>{title}</span>}
    </button>
  );
}
