'use client';
// Được, mất, bị loại: số bay lên ngay chỗ ngồi, ghế rung, màn loé đỏ. Gắn một lần trong Shell cho mọi game có ghế.
import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { feedback } from '../lib/feedback';
import { changes, type Change, type What } from '../lib/fx/changes';
import { still } from './box-fx';
import { icons } from './goods';

interface Float { id: number; x: number; y: number; rotate: string; change: Change }

const UNIT: Record<What, string> = { score: '', vp: '⭐', coin: '💰', life: '❤️', out: '💀', reveal: '👁' };
const lost = ({ what, n }: Change) => what === 'out' || what === 'reveal' || n < 0;
const text = ({ what, n }: Change) => (what === 'out' || what === 'reveal' ? UNIT[what] : `${n > 0 ? '+' : ''}${n}${UNIT[what]}`);
let next = 0;

export function SeatFx({ state }: { state: object }) {
  const before = useRef(state);
  const [floats, setFloats] = useState<Float[]>([]);
  // Layout effect để máy (useBot) thấy hoạt cảnh đang chạy mà đợi.
  useLayoutEffect(() => {
    const list = changes(before.current, state);
    before.current = state;
    if (!list.length) return;
    if (list.some((c) => c.what === 'out')) feedback('boom');
    if (still()) return;
    const count: Record<number, number> = {};
    const added = list.flatMap((change) => {
      const seat = document.querySelector<HTMLElement>(`.screen.game [data-seat="${change.seat}"]`);
      if (!seat) return [];
      if (change.what === 'life' && change.n < 0 || change.what === 'out' || change.what === 'reveal') {
        seat.animate([0, -9, 8, -6, 4, 0].map((x) => ({ translate: `${x}px`, boxShadow: x ? '0 0 22px 6px #e5484d' : 'none' })), { duration: 450, composite: 'add' });
      }
      const r = seat.getBoundingClientRect();
      const i = (count[change.seat] = (count[change.seat] ?? -1) + 1);
      return [{ id: next++, x: r.x + r.width / 2 + i * 44, y: r.y + r.height / 2, rotate: seat.querySelector<HTMLElement>('.seat-box')?.style.rotate || '0deg', change }];
    });
    setFloats((old) => [...old, ...added]);
  }, [state]);

  if (!floats.length) return null;
  return createPortal(floats.map(({ id, x, y, rotate, change }) => (
    <div key={id} aria-hidden>
      {change.what === 'out' && <span className="fx-flash" />}
      <span className={`fx-float${lost(change) ? ' lost' : ''}`} style={{ left: x, top: y, rotate }}
        onAnimationEnd={() => setFloats((old) => old.filter((f) => f.id !== id))}>
        <b>{icons(text(change))}</b>
      </span>
    </div>
  )), document.body);
}
