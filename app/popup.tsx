'use client';
// Tờ giấy mở riêng trên lớp trên cùng (tuỳ chọn thẻ, bảng điểm, biên bản lượt chơi).
import type { ReactNode } from 'react';
import { Layer } from './error-popup';

export function Popup({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  return (
    <Layer label={label} className="pop-layer" onClose={onClose}>
      <div className="sheet report pop-sheet">{children}</div>
    </Layer>
  );
}
