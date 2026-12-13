'use client';
// Bàn chơi: mỗi người một chỗ ở góc/cạnh máy, chỗ ngồi xoay về phía người đó.
import { createContext, type ReactNode } from 'react';

export type Spot = 'tl' | 't' | 'tr' | 'ml' | 'mr' | 'bl' | 'b' | 'br';

/** Góc xoay của chỗ ngồi hiện tại, để đổi hướng kéo tay trên màn hình về hướng của người ngồi đó. */
export const Rotation = createContext(0);
export const toLocal = (rotation: number, dx: number, dy: number): [number, number] =>
  rotation === 180 ? [-dx, -dy] : rotation === 90 ? [dy, -dx] : rotation === -90 ? [-dy, dx] : [dx, dy];

const ANGLE: Record<Spot, number> = { tl: 180, t: 180, tr: 180, ml: 90, mr: -90, bl: 0, b: 0, br: 0 };

/** Chỗ ngồi theo số người, xếp theo chiều kim đồng hồ. */
export const spots = (count: number): Spot[] =>
  (({ 2: ['b', 't'], 3: ['bl', 'tl', 'tr'], 4: ['bl', 'tl', 'tr', 'br'], 5: ['bl', 'tl', 'tr', 'mr', 'br'] }) as Record<number, Spot[]>)[count]
  ?? (count === 7 ? ['bl', 'ml', 'tl', 't', 'tr', 'mr', 'br'] : ['bl', 'ml', 'tl', 'tr', 'mr', 'br']);

export interface SeatSpec {
  at: Spot;
  color?: string;
  active?: boolean;
  angle?: number; // ghi đè hướng ngồi theo góc
  content: ReactNode;
}

export function Table({ seats, children, className = '' }: { seats: SeatSpec[]; children?: ReactNode; className?: string }) {
  const seat = (at: Spot) => {
    const s = seats.find((x) => x.at === at);
    if (!s) return null;
    const side = at === 'ml' || at === 'mr';
    const angle = s.angle ?? ANGLE[at];
    return (
      <section key={at} className={`seat ${side ? 'side' : at.length === 1 ? 'wide' : 'corner'}${s.active ? ' active' : ''}${s.angle === undefined ? '' : ' turned'} at-${at}`}
        style={{ '--seat': s.color ?? '#f5d90a' } as React.CSSProperties}>
        <Rotation.Provider value={angle}>
          <div className="seat-box" style={{ rotate: `${angle}deg` }}>{s.content}</div>
        </Rotation.Provider>
      </section>
    );
  };
  // ponytail: ghế đổi cạnh thì React dựng lại nội dung; nội dung ghế không giữ state riêng.
  return (
    <div className={`table ${className}`}>
      <div className="seat-row">{seat('tl')}{seat('t')}{seat('tr')}</div>
      <div className="table-mid">{seat('ml')}<div className="center">{children}</div>{seat('mr')}</div>
      <div className="seat-row">{seat('bl')}{seat('b')}{seat('br')}</div>
    </div>
  );
}
