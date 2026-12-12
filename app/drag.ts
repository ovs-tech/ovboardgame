'use client';
// Cầm quân trên bàn SVG: kéo thả như cờ thật, hoặc chạm quân rồi chạm ô đến.
import { useEffect, useRef, useState, type PointerEvent } from 'react';

/** Quân cầm được gắn data-piece={id}. `reset` đổi thì bỏ quân đang cầm. */
export function useDrag(drop: (id: number, x: number, y: number) => void, reset: unknown) {
  const [picked, setPicked] = useState<number | null>(null);
  const [held, setHeld] = useState<{ id: number; x: number; y: number } | null>(null);
  const start = useRef<{ id: number | null; x: number; y: number; moved: boolean } | null>(null);
  useEffect(() => { setPicked(null); setHeld(null); start.current = null; }, [reset]);

  const point = (e: PointerEvent<SVGSVGElement>) =>
    new DOMPoint(e.clientX, e.clientY).matrixTransform(e.currentTarget.getScreenCTM()!.inverse());
  const cancel = () => { start.current = null; setHeld(null); };

  const props = {
    onPointerDown: (e: PointerEvent<SVGSVGElement>) => {
      const el = (e.target as Element).closest('[data-piece]');
      const { x, y } = point(e);
      start.current = { id: el ? Number(el.getAttribute('data-piece')) : null, x, y, moved: false };
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
    },
    onPointerMove: (e: PointerEvent<SVGSVGElement>) => {
      const s = start.current;
      if (!s || s.id === null) return;
      const { x, y } = point(e);
      if (!s.moved && Math.hypot(x - s.x, y - s.y) < 0.2) return;
      s.moved = true;
      setHeld({ id: s.id, x, y });
    },
    onPointerUp: (e: PointerEvent<SVGSVGElement>) => {
      const s = start.current;
      cancel();
      if (!s) return;
      const { x, y } = point(e);
      if (s.moved) { drop(s.id!, x, y); setPicked(null); }
      else if (s.id !== null) setPicked((p) => (p === s.id ? null : s.id));
      else if (picked !== null) { drop(picked, x, y); setPicked(null); }
    },
    onPointerCancel: cancel,
  };
  return { props, held, picked, active: held?.id ?? picked };
}
