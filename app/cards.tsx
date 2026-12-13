'use client';
// Lá bài và thao tác nặn bài, dùng cho các game bài.
import { useContext, useRef, useState, type CSSProperties } from 'react';
import { cardName, RANKS, rankOf, SUITS } from '../lib/cards';
import { feedback, unlockAudio } from '../lib/feedback';
import { Rotation, toLocal } from './table';

export function Card({ card, selected, onClick, style }: {
  card: number | null;
  selected?: boolean;
  onClick?: () => void;
  style?: CSSProperties;
}) {
  if (card === null || card < 0) return <span className="playing-card back-side" style={style} aria-label="Lá úp" />;
  const className = `playing-card${(card & 3) >= 2 ? ' red' : ''}${selected ? ' selected' : ''}`;
  // Chỉ số ở góc trên trái để nặn hé ra là đọc được.
  const face = (
    <>
      <b>{RANKS[rankOf(card)]}<br />{SUITS[card & 3]}</b>
      <i aria-hidden>{SUITS[card & 3]}</i>
    </>
  );
  return onClick ? (
    <button className={className} style={style} aria-label={cardName(card)} aria-pressed={selected} onClick={onClick}>{face}</button>
  ) : (
    <span className={className} style={style} aria-label={cardName(card)}>{face}</span>
  );
}

/** Kéo lớp lưng từ từ để hé mặt bài. `onOpen`: kéo quá nửa thì lật hẳn; không có thì buông tay là úp lại. */
export function Squeeze({ card, onOpen }: { card: number; onOpen?: () => void }) {
  const rotation = useContext(Rotation);
  const start = useRef<[number, number] | null>(null);
  const [pull, setPull] = useState<[number, number]>([0, 0]);
  const release = (open: boolean) => {
    start.current = null;
    setPull([0, 0]);
    if (open) { feedback('step'); onOpen?.(); }
  };
  return (
    <span className="squeeze" role="button" tabIndex={0} aria-label="Nặn bài"
      onPointerDown={(e) => {
        unlockAudio();
        start.current = [e.clientX, e.clientY];
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
      }}
      onPointerMove={(e) => {
        if (start.current) setPull(toLocal(rotation, e.clientX - start.current[0], e.clientY - start.current[1]));
      }}
      onPointerUp={() => release(Math.hypot(...pull) > 45)}
      onPointerCancel={() => release(false)}
      onKeyDown={(e) => { if (e.key === 'Enter') onOpen?.(); }}>
      <Card card={card} />
      <span className="playing-card back-side cover" style={{ transform: `translate(${pull[0]}px, ${pull[1]}px)` }} />
    </span>
  );
}
