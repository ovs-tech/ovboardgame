'use client';
// Lá bài và thao tác nặn bài, dùng cho các game bài.
import { tr } from '../lib/i18n';
import { useContext, useRef, useState, type CSSProperties } from 'react';
import { cardName, RANKS, rankOf, SUITS } from '../lib/cards';
import { feedback, unlockAudio } from '../lib/feedback';
import { Court } from './card-art';
import { SUIT } from './covers';
import { Rotation, toLocal } from './table';

const SHAPES = [SUIT.s, SUIT.c, SUIT.d, SUIT.h];
// Chỗ đặt chất cho lá 2..10, trong vùng bên phải chỉ số.
const L = 24, M = 32, H = 40;
const PIPS: Record<string, [number, number, number?][]> = {
  '2': [[M, 17], [M, 51]],
  '3': [[M, 15], [M, 34], [M, 53]],
  '4': [[L, 17], [H, 17], [L, 51], [H, 51]],
  '5': [[L, 17], [H, 17], [M, 34], [L, 51], [H, 51]],
  '6': [[L, 15], [H, 15], [L, 34], [H, 34], [L, 53], [H, 53]],
  '7': [[L, 15], [H, 15], [M, 24.5], [L, 34], [H, 34], [L, 53], [H, 53]],
  '8': [[L, 15], [H, 15], [M, 24.5], [L, 34], [H, 34], [M, 43.5], [L, 53], [H, 53]],
  '9': [[L, 13], [H, 13], [L, 27], [H, 27], [M, 34], [L, 41], [H, 41], [L, 55], [H, 55]],
  '10': [[L, 13], [H, 13], [M, 20], [L, 27], [H, 27], [L, 41], [H, 41], [M, 48], [L, 55], [H, 55]],
};

function Front({ rank, suit }: { rank: string; suit: number }) {
  const pip = (x: number, y: number, s: number, key?: number) => (
    <path key={key} d={SHAPES[suit]} fill="currentColor" transform={`translate(${x} ${y}) scale(${s})`} />
  );
  return (
    <svg className="pips" viewBox="0 0 48 68" aria-hidden>
      {PIPS[rank] ? PIPS[rank].map(([x, y], i) => pip(x, y, PIPS[rank]!.length > 6 ? .4 : .52, i)) : rank === 'A' ? (
        <>
          <circle cx="30" cy="36" r="15" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2.6" />
          {pip(30, 36, 1.15)}
        </>
      ) : (
        <>
          <Court rank={rank} red={suit >= 2} />
          {pip(24, 14, .42)}
        </>
      )}
    </svg>
  );
}

export function Card({ card, selected, onClick, style }: {
  card: number | null;
  selected?: boolean;
  onClick?: () => void;
  style?: CSSProperties;
}) {
  if (card === null || card < 0) return <span className="playing-card back-side" style={style} aria-label={tr('Lá úp')} />;
  const className = `playing-card${(card & 3) >= 2 ? ' red' : ''}${selected ? ' selected' : ''}`;
  // Chỉ số ở góc trên trái để nặn hé ra là đọc được.
  const face = (
    <>
      <b>{RANKS[rankOf(card)]}<br />{SUITS[card & 3]}</b>
      <Front rank={RANKS[rankOf(card)]!} suit={card & 3} />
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
    <span className="squeeze" role="button" tabIndex={0} aria-label={tr('Nặn bài')}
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
      <span aria-hidden="true" style={{ display: 'contents' }}><Card card={card} /></span>
      <span className="playing-card back-side cover" style={{ transform: `translate(${pull[0]}px, ${pull[1]}px)` }} />
    </span>
  );
}
