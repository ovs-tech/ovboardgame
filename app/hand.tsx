'use client';
// Bài cầm trên tay, dùng cho game đánh bài theo lượt (tiến lên, phỏm, cát tê).
import { useContext, useRef } from 'react';
import { Card } from './cards';
import { Rotation, toLocal, type Spot } from './table';

/** Chạm để chọn, vuốt về giữa bàn để đánh. */
export function Hand({ cards, picked, onPick, onThrow }: {
  cards: number[];
  picked: number[];
  onPick: (card: number) => void;
  onThrow: () => void;
}) {
  const rotation = useContext(Rotation);
  const start = useRef<[number, number] | null>(null);
  return (
    <div className="fan tight hand"
      onPointerDown={(e) => { start.current = [e.clientX, e.clientY]; }}
      onPointerUp={(e) => {
        const from = start.current;
        start.current = null;
        if (from && toLocal(rotation, e.clientX - from[0], e.clientY - from[1])[1] < -40) onThrow();
      }}>
      {cards.map((c) => <Card key={c} card={c} selected={picked.includes(c)} onClick={() => onPick(c)} />)}
    </div>
  );
}

/**
 * Ghế được nở ra để xoè bài. Chơi một mình thì luôn là ghế người thật, để không ghế nào nhảy chỗ theo lượt;
 * đông người thì theo người đang đánh, còn lượt của máy thì giữ nguyên chỗ (null).
 */
export function focusSeat(count: number, turn: number, isBot: (seat: number) => boolean): number | null {
  const humans = Array.from({ length: count }, (_, p) => p).filter((p) => !isBot(p));
  return humans.length === 1 ? humans[0]! : isBot(turn) ? null : turn;
}

/**
 * Ghế đang đánh nở hết cạnh để đủ chỗ xoè bài, người cùng cạnh dạt sang bên.
 * Đông người mà cạnh bên đã có ghế, hoặc người đánh ngồi ở cạnh bên, thì giữ nguyên chỗ.
 */
export function widen(places: Spot[], seat: number, turn: number | null): Spot {
  const at = places[seat]!;
  if (turn === null) return at;
  const active = places[turn]!;
  if (active.length === 1 || active[0] === 'm') return at;
  const mate = places.find((x) => x !== active && x[0] === active[0]);
  const side: Spot | undefined = mate && (mate[1] === 'l' ? 'ml' : 'mr');
  if (side && places.includes(side)) return at;
  if (seat === turn) return active[0] as Spot;
  return at === mate ? side! : at;
}
