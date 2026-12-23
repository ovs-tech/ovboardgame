'use client';
// Bàn chơi: mỗi người một chỗ ở góc/cạnh máy, chỗ ngồi xoay về phía người đó.
import { createContext, useContext, type ReactNode } from 'react';

export type Spot = 'tl' | 't' | 'tr' | 'ml' | 'mr' | 'bl' | 'b' | 'br';

/** Góc xoay của chỗ ngồi hiện tại, để đổi hướng kéo tay trên màn hình về hướng của người ngồi đó. */
export const Rotation = createContext(0);
export const toLocal = (rotation: number, dx: number, dy: number): [number, number] =>
  rotation === 180 ? [-dx, -dy] : rotation === 90 ? [dy, -dx] : rotation === -90 ? [-dy, dx] : [dx, dy];

const ANGLE: Record<Spot, number> = { tl: 180, t: 180, tr: 180, ml: 90, mr: -90, bl: 0, b: 0, br: 0 };

/** Một người chơi với máy trên một máy: ghế nào là máy. Ghế đó không ai ngồi nên không cần quay đi. */
export const Lone = createContext<((seat: number) => boolean) | null>(null);

/** Chỗ ngồi theo số người, xếp theo chiều kim đồng hồ. */
export const spots = (count: number): Spot[] =>
  (({ 2: ['b', 't'], 3: ['bl', 'tl', 'tr'], 4: ['bl', 'tl', 'tr', 'br'], 5: ['bl', 'tl', 'tr', 'mr', 'br'] }) as Record<number, Spot[]>)[count]
  ?? (count === 7 ? ['bl', 'ml', 'tl', 't', 'tr', 'mr', 'br'] : ['bl', 'ml', 'tl', 'tr', 'mr', 'br']);

/** Đang ở chỗ ngồi của chính máy này (trong phòng): bài riêng mở sẵn, không cần úp. */
export const Private = createContext(false);

export interface SeatSpec {
  at: Spot;
  color?: string;
  active?: boolean;
  angle?: number; // ghi đè hướng ngồi theo góc
  content: ReactNode;
}

/** Chỗ ngồi của từng ghế; trong phòng thì ghế của máy này ở dưới, người khác ở trên. */
export const seating = (count: number, me: number | null): Spot[] =>
  me === null ? spots(count) : Array.from({ length: count }, (_, p) => (p === me ? 'b' : 't'));

// `data-seat` trên mỗi ghế: để hiệu ứng tìm được chỗ ngồi trên màn hình.
/** `me`: trong phòng, máy này ngồi ghế nào; `seats` xếp theo số ghế và không xoay. */
export function Table({ seats, children, className = '', me = null }: {
  seats: SeatSpec[]; children?: ReactNode; className?: string; me?: number | null;
}) {
  const lone = useContext(Lone);
  if (me !== null) {
    const box = (s: SeatSpec, p: number, kind: string) => (
      <section key={p} data-seat={p} className={`seat ${kind}${s.active ? ' active' : ''}`} style={{ '--seat': s.color ?? '#f5d90a' } as React.CSSProperties}>
        <div className="seat-box">{s.content}</div>
      </section>
    );
    const others = seats.map((_, i) => (me + 1 + i) % seats.length).slice(0, -1);
    return (
      <div className={`table ${className}`}>
        <div className="peers">{others.map((p) => box(seats[p]!, p, 'peer'))}</div>
        <div className="table-mid"><div className={`center`}>{children}</div></div>
        <div className="seat-row"><Private.Provider value>{box(seats[me]!, me, 'wide')}</Private.Provider></div>
      </div>
    );
  }
  const seat = (at: Spot) => {
    const s = seats.find((x) => x.at === at);
    if (!s) return null;
    const side = at === 'ml' || at === 'mr';
    const angle = s.angle ?? (!side && lone?.(seats.indexOf(s)) ? 0 : ANGLE[at]);
    return (
      <section key={at} data-seat={seats.indexOf(s)} className={`seat ${side ? 'side' : at.length === 1 ? 'wide' : 'corner'}${s.active ? ' active' : ''}${s.angle === undefined ? '' : ' turned'} at-${at}`}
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
      <div className="table-mid">{seat('ml')}<div className={`center`}>{children}</div>{seat('mr')}</div>
      <div className="seat-row">{seat('bl')}{seat('b')}{seat('br')}</div>
    </div>
  );
}
