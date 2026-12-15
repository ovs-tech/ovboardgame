import { tr } from '../../lib/i18n';
import { named } from '../../lib/names';
import { TRACK_CELLS, horseCell, rotate, stairCell, type Cell } from '../../lib/ca-ngua/board';
import { current, legalMoves, type Color, type State } from '../../lib/ca-ngua/rules';
import { useDrag } from '../drag';
import { PieceHat } from '../skin-fx';

export const COLORS = ['#c9363b', '#24784a', '#a86f00', '#2f63b5'] as const;
export const NAMES = [tr('Đỏ'), tr('Xanh lá'), tr('Vàng'), tr('Xanh dương')] as const;
/** Tên gọi của một màu: tên người chơi nếu đã đặt trong phòng. */
export const colorName = (players: readonly number[], color: number) => named(players.indexOf(color), NAMES[color]!);
const ALL: Color[] = [0, 1, 2, 3];
const mid = (v: number) => v + 0.5;

export function Board({ state, horses, busy, onMove, selected }: {
  state: State;
  horses: number[][]; // vị trí đang hiển thị, có thể còn đi sau state
  busy: boolean;
  onMove: (horse: number, to: number) => void; // người chơi đã tự đặt ngựa vào đúng ô
  selected?: number; // ngựa đang chọn bằng nút (TV, bàn phím)
}) {
  const movable = busy ? [] : legalMoves(state); // lượt của máy thì truyền busy
  const turn = current(state);
  // Ngựa trong chuồng tương đương nhau: con nào cầm cũng ra quân.
  const moveOf = (horse: number) =>
    movable.find((m) => m.horse === horse || (state.horses[turn]![horse] === -1 && m.from === -1));
  const drag = useDrag((horse, x, y) => {
    const move = moveOf(horse);
    if (!move) return;
    const [cx, cy] = horseCell(turn, move.horse, move.to);
    if (Math.hypot(x - mid(cx), y - mid(cy)) < 1.1) onMove(move.horse, move.to);
  }, `${state.turn}-${state.dice}`);
  const picked = drag.active ?? selected;
  const chosen = picked === undefined ? undefined : moveOf(picked);
  const square = ([x, y]: Cell, fill: string, key: string) => (
    <rect key={key} x={x + 0.05} y={y + 0.05} width={0.9} height={0.9} rx={0.2} fill={fill} />
  );
  const body = (c: Color) => (
    <>
      <circle r={0.42} fill={COLORS[c]} stroke="#2a1d16" strokeWidth={0.09} />
      <text className="piece">♞</text>
      <PieceHat r={0.42} />
    </>
  );

  return (
    <svg viewBox="0 0 15 15" className="board" role="img" aria-label={tr('Bàn cờ cá ngựa')} {...drag.props}>
      <rect className="board-base" width={15} height={15} rx={0.4} fill="#f4e9d3" />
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
      {chosen && (() => {
        const [x, y] = horseCell(turn, chosen.horse, chosen.to);
        return <circle cx={mid(x)} cy={mid(y)} r={0.6} className="halo" />;
      })()}
      {state.players.flatMap((c) =>
        horses[c]!.map((pos, i) => {
          const [x, y] = horseCell(c, i, pos);
          const move = c === turn ? moveOf(i) : undefined;
          return (
            <g key={`${c}-${i}`} className={pos === -1 ? 'horse home' : 'horse'} style={{ transform: `translate(${mid(x)}px, ${mid(y)}px)` }}
              data-piece={move ? i : undefined} opacity={c === turn && drag.held?.id === i ? 0.3 : 1}
              role={move ? 'button' : undefined} aria-label={tr('Ngựa {0} {1}', NAMES[c], i + 1)}>
              {move && <circle r={0.62} className="halo" />}
              {move && i === selected && <circle r={0.6} className="capture" />}
              {/* key theo vị trí để hoạt ảnh nhảy chạy lại ở mỗi ô. */}
              <g key={pos} className={pos === -1 ? undefined : 'hop'}>{body(c)}</g>
              {/* Vùng chạm rộng hơn hình vẽ cho ngón tay trên điện thoại. */}
              {move && <circle r={0.75} fill="transparent" />}
            </g>
          );
        }),
      )}
      {drag.held && <g className="lifted" transform={`translate(${drag.held.x} ${drag.held.y}) scale(1.6)`}>{body(turn)}</g>}
    </svg>
  );
}
