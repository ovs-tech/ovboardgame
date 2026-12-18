'use client';
// Bài đã đánh nằm lại giữa bàn, hơi xô lệch như bàn thật; lá mới bay vào từ phía người đánh.
import { tr } from '../lib/i18n';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { still } from './box-fx';
import type { Spot } from './table';

export interface Laid {
  key: string; // mỗi lần đặt xuống một khoá riêng
  from?: Spot;
  /** Ghế đã đánh: lá bay từ đúng chỗ ngồi trên màn hình và nằm lệch về phía đó (thay cho `from`). */
  seat?: number;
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
  // Lá có sẵn lúc mở màn hình thì nằm yên, lá tới sau mới bay.
  const born = useRef(false);
  useEffect(() => { born.current = true; }, []);
  return (
    <div className={`heap${small ? ' small' : ''}`} aria-label={tr('Bài đã đánh')}>
      {shown.map((item, i) => {
        const h = hash(item.key);
        const top = i === shown.length - 1 ? ' top' : '';
        const rotate = `${(h % 25) - 12}deg`;
        if (item.seat !== undefined) {
          return <Thrown key={item.key} seat={item.seat} born={born} className={`laid thrown${top}`} rotate={rotate}
            jitter={[((h >> 5) % 13) - 6, ((h >> 11) % 9) - 4]}>{item.node}</Thrown>;
        }
        return (
          <div key={item.key} className={`laid${top}`}
            style={{ ...flyFrom(item.from), rotate, translate: `${((h >> 5) % 57) - 28}px ${((h >> 11) % 25) - 12}px` }}>
            {item.node}
          </div>
        );
      })}
    </div>
  );
}

/** Một lá bay từ chỗ ngồi `seat`: úp lúc rời tay, lật giữa đường, đáp xuống thì nảy nhẹ. */
function Thrown({ seat, born, className, rotate, jitter, children }: {
  seat: number; born: RefObject<boolean>; className: string; rotate: string; jitter: [number, number]; children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    const [dx, dy] = towards(el.parentElement!, document.querySelector(`[data-seat="${seat}"]`));
    const far = Math.hypot(dx, dy) || 1;
    // Ghế ở góc lệch ngang ít hơn dọc nhiều: nhân ba chiều ngang cho lá của hai góc tách hẳn nhau.
    const side = Math.max(-1, Math.min(1, (dx / far) * 3));
    const land = `${side * 32 + jitter[0]}px ${(dy / far) * 24 + jitter[1]}px`;
    el.style.translate = land;
    if (!born.current || still()) return;
    const timing: KeyframeAnimationOptions = { duration: 450, delay: 150, fill: 'backwards', easing: 'cubic-bezier(.3, .7, .3, 1)' };
    el.animate([
      { translate: `${dx}px ${dy}px`, scale: '1.15', rotate: '-40deg' },
      { scale: '0 1.15', offset: 0.5 },
      { translate: land, scale: '.94', offset: 0.85 },
      { translate: land, scale: '1', rotate },
    ], timing);
    back.current!.animate([{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0, offset: 0.5 }, { opacity: 0 }], timing);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <div ref={ref} className={className} style={{ rotate }}>{children}<span ref={back} className="flip-back" aria-hidden /></div>;
}

/** Từ giữa `from` tới giữa `to`, theo px của `from` (bàn có thể đang bị thu nhỏ). */
export function towards(from: HTMLElement, to: Element | null): [number, number] {
  if (!to) return [0, 0];
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  const zoom = a.width / from.offsetWidth || 1;
  return [(b.x + b.width / 2 - a.x - a.width / 2) / zoom, (b.y + b.height / 2 - a.y - a.height / 2) / zoom];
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
