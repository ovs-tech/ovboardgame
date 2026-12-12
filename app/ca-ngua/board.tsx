import { TRACK_CELLS, horseCell, rotate, stairCell, type Cell } from '../../lib/ca-ngua/board';
import { current, legalMoves, type Color, type State } from '../../lib/ca-ngua/rules';

export const COLORS = ['#e5484d', '#2f9e56', '#eab308', '#3b82f6'] as const;
export const NAMES = ['Đỏ', 'Xanh lá', 'Vàng', 'Xanh dương'] as const;
const ALL: Color[] = [0, 1, 2, 3];
const mid = (v: number) => v + 0.5;

export function Board({ state, horses, busy, onHorse }: {
  state: State;
  horses: number[][]; // vị trí đang hiển thị, có thể còn đi sau state
  busy: boolean;
  onHorse: (horse: number) => void;
}) {
  const movable = busy ? [] : legalMoves(state);
  const turn = current(state);
  const square = ([x, y]: Cell, fill: string, key: string) => (
    <rect key={key} x={x + 0.05} y={y + 0.05} width={0.9} height={0.9} rx={0.2} fill={fill} />
  );

  return (
    <svg viewBox="0 0 15 15" className="board" role="img" aria-label="Bàn cờ cá ngựa">
      <rect width={15} height={15} rx={0.4} fill="#f4efe3" />
      {ALL.map((c) => {
        const [x, y] = rotate([2.5, 2.5], c);
        return (
          <rect key={c} x={x + 0.5 - 2.8} y={y + 0.5 - 2.8} width={5.6} height={5.6} rx={0.6}
            fill={COLORS[c]} opacity={state.players.includes(c) ? (c === turn ? 0.45 : 0.22) : 0.07} />
        );
      })}
      {TRACK_CELLS.map((cell, i) => square(cell, i % 14 === 0 ? COLORS[(i / 14) as Color] : '#fff', `t${i}`))}
      {ALL.flatMap((c) =>
        [1, 2, 3, 4, 5, 6].map((step) => {
          const [x, y] = stairCell(c, step);
          return (
            <g key={`s${c}-${step}`}>
              {square([x, y], COLORS[c], 'bg')}
              <text x={mid(x)} y={mid(y)} className="step">{step}</text>
            </g>
          );
        }),
      )}
      {state.players.flatMap((c) =>
        horses[c]!.map((pos, i) => {
          const [x, y] = horseCell(c, i, pos);
          // Ngựa trong chuồng tương đương nhau: con nào bấm cũng ra quân.
          const move = c === turn ? movable.find((m) => m.horse === i || (pos === -1 && m.from === -1)) : undefined;
          return (
            <g key={`${c}-${i}`} className={pos === -1 ? 'horse home' : 'horse'} style={{ transform: `translate(${mid(x)}px, ${mid(y)}px)` }}
              onClick={move ? () => onHorse(move.horse) : undefined}
              role={move ? 'button' : undefined} aria-label={`Ngựa ${NAMES[c]} ${i + 1}`}>
              {move && <circle r={0.62} className="halo" />}
              {/* key theo vị trí để hoạt ảnh nhảy chạy lại ở mỗi ô. */}
              <g key={pos} className={pos === -1 ? undefined : 'hop'}>
                <circle r={0.42} fill={COLORS[c]} stroke="#1d2433" strokeWidth={0.09} />
                <text className="piece">♞</text>
              </g>
              {/* Vùng chạm rộng hơn hình vẽ cho ngón tay trên điện thoại. */}
              {move && <circle r={0.75} fill="transparent" />}
            </g>
          );
        }),
      )}
    </svg>
  );
}
