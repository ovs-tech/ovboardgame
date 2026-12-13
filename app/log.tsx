'use client';
// Nhật ký ván: không chiếm chỗ trên bàn. Một dòng tin mới nhất dưới thanh trên, chạm để mở bảng bên cạnh.
import { createContext, useContext, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { append } from '../lib/log/log';

/** Chỗ trong khung bàn chơi để gắn dòng tin. */
export const LogSlot = createContext<HTMLElement | null>(null);

const OPEN_KEY = 'ovbg.nhat-ky';

export function GameLog({ lines }: { lines: string[] }) {
  const slot = useContext(LogSlot);
  const [history, setHistory] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const key = lines.filter(Boolean).join('\n');
  useEffect(() => { if (key) setHistory((h) => append(h, key.split('\n'))); }, [key]);
  useEffect(() => setOpen(localStorage.getItem(OPEN_KEY) === '1'), []);
  const toggle = () => {
    setOpen(!open);
    localStorage.setItem(OPEN_KEY, open ? '0' : '1');
  };
  if (!slot) return null;
  return createPortal(
    <>
      <button className="log-line" aria-expanded={open} onClick={toggle}>
        <span aria-hidden>📜</span>
        <span className="log-last" aria-live="polite">{history.at(-1) ?? 'Nhật ký ván'}</span>
      </button>
      {open && (
        <aside className="log-panel" aria-label="Nhật ký ván">
          <header>
            <b>Nhật ký ván</b>
            <button className="link" onClick={toggle}>Đóng</button>
          </header>
          {/* Mới nhất ở trên cùng. */}
          <ol reversed>{[...history].reverse().map((line, i) => <li key={history.length - i}>{line}</li>)}</ol>
          {!history.length && <p>Chưa có gì.</p>}
        </aside>
      )}
    </>,
    slot,
  );
}
