'use client';
// Bài đã đánh nằm lại giữa bàn, hơi xô lệch như bàn thật; lá mới bay vào từ phía người đánh.
import { tr } from '../lib/i18n';
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import type { Spot } from './table';

export interface Laid {
  key: string; // mỗi lần đặt xuống một khoá riêng
  from?: Spot;
  node: ReactNode;
}

const FROM: Record<Spot, [number, number]> = {
  b: [0, 180], t: [0, -180], ml: [-160, 0], mr: [160, 0], bl: [-120, 180], br: [120, 180], tl: [-120, -180], tr: [120, -180],
};

/** Biến CSS cho hiệu ứng ném bài từ chỗ ngồi `from`. */
export const flyFrom = (from?: Spot) =>
  from ? ({ '--dx': `${FROM[from][0]}px`, '--dy': `${FROM[from][1]}px` } as CSSProperties) : undefined;

// Xô lệch cố định theo khoá, để lá đã nằm xuống không nhúc nhích mỗi lần vẽ lại.
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export function Heap({ items, keep = 14, small }: { items: Laid[]; keep?: number; small?: boolean }) {
  const shown = items.slice(-keep);
  return (
    <div className={`heap${small ? ' small' : ''}`} aria-label={tr('Bài đã đánh')}>
      {shown.map((item, i) => {
        const h = hash(item.key);
        return (
          <div key={item.key} className={i === shown.length - 1 ? 'laid top' : 'laid'}
            style={{ ...flyFrom(item.from), rotate: `${(h % 25) - 12}deg`, translate: `${((h >> 5) % 57) - 28}px ${((h >> 11) % 25) - 12}px` }}>
            {item.node}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Cho game mà State chỉ giữ lượt bài hiện tại: gom lại những gì đã đặt xuống từ lúc mở màn hình.
 * `fresh`: vừa chia bài, dọn bàn.
 */
export function useLaid(add: Laid[], fresh: boolean): Laid[] {
  const [list, setList] = useState<Laid[]>([]);
  const keys = add.map((x) => x.key).join('|');
  useEffect(() => {
    setList((old) => {
      const base = fresh ? [] : old;
      const news = add.filter((x) => !base.some((y) => y.key === x.key));
      return news.length || base !== old ? [...base, ...news] : old;
    });
  }, [keys, fresh]); // eslint-disable-line react-hooks/exhaustive-deps
  return list;
}
