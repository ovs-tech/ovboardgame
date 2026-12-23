'use client';
// Công dụng lá bài: dấu ? trên lá mở bản phóng to, tờ hướng dẫn liệt kê đủ từng lá.
import { icons } from './goods';
import { tr } from '../lib/i18n';
import { createContext, useContext, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Rotation } from './table';

export interface CardDoc {
  name: string;
  note: string;
  icon?: ReactNode;
  color?: string;
  /** Dòng phụ: số lá trong bộ, giá… */
  tag?: string;
  /** Tiêu đề nhóm trong tờ hướng dẫn. */
  group?: string;
}

/** Game khai báo bộ bài của mình ở đây, tờ hướng dẫn tự có thêm mục "Từng lá bài". */
export const CardDocs = createContext<CardDoc[] | null>(null);

/** Nút mở công dụng một lá; bấm chỗ nào cũng đóng. Xoay theo người vừa hỏi. */
export function CardAsk({ doc, className = 'card-ask', children = '?' }: { doc: CardDoc; className?: string; children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const angle = useContext(Rotation);
  return (
    <>
      <button type="button" className={className} aria-label={tr('Công dụng: {0}', doc.name)} onClick={() => setOpen(true)}>{children}</button>
      {open && createPortal(
        <div className="card-pop-back" role="dialog" aria-modal="true" aria-label={doc.name} onClick={(e) => { e.stopPropagation(); setOpen(false); }}>
          <div className="card-pop" style={{ rotate: `${angle}deg` }}>
            <div className="card-pop-face" style={{ '--tint': doc.color } as React.CSSProperties}>
              {doc.icon !== undefined && <b>{doc.icon}</b>}
              <h3>{doc.name}</h3>
              {doc.tag && <small>{icons(doc.tag)}</small>}
            </div>
            <p>{icons(doc.note)}</p>
            <button type="button" className="chip-btn" autoFocus>{tr('Đóng')}</button>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}

/** Một lá trong mục "Từng lá bài" của tờ hướng dẫn. */
export function CardTile({ doc }: { doc: CardDoc }) {
  return (
    <article className="card-tile" style={{ '--tint': doc.color } as React.CSSProperties}>
      <header>
        <i aria-hidden>{doc.icon}</i>
        <b>{doc.name}</b>
      </header>
      {doc.tag && <small>{icons(doc.tag)}</small>}
      <p>{icons(doc.note)}</p>
    </article>
  );
}
