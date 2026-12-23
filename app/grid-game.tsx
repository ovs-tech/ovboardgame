'use client';
// Phần chung của cờ vua và cờ tướng: cầm quân kéo thả, mỗi người một phía.
import { tr } from '../lib/i18n';
import type { CSSProperties, ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { feedback } from '../lib/feedback';
import { sideOf, type Step } from '../lib/grid';
import type { Brain } from '../lib/bot';
import { useBrain } from './bot';
import { useDrag } from './drag';
import type { Moves } from './shell';
import { Table } from './table';

type Board = { board: string[]; turn: number; last: Step | null; over: boolean; winner: number | null };

interface Props {
  state: Board;
  moves: Moves;
  rematch: () => void;
  legal: Step[];
  check: boolean;
  names: [string, string];
  isBot: (seat: number) => boolean;
  me: number | null; // trong phòng: máy này cầm bên nào
  brain: Brain<any>; // mỗi game có State riêng
  cols: number;
  rows: number;
  initial: string[]; // thế đầu ván, để biết quân nào đã bị ăn
  background: ReactNode;
  piece: (p: string) => ReactNode;
}

export function GridGame({ state, moves, rematch, legal, check, names, isBot, me, brain, cols, rows, initial, background, piece }: Props) {
  const [promo, setPromo] = useState<Step[]>([]);
  const { board, turn, last, over, winner } = state;
  const go = (m: Step) => moves.move!(m.from, m.to, m.promo);
  // Bàn trước nước vừa rồi, để biết quân nào vừa bị ăn. So bằng chuỗi: trong phòng mảng được dựng lại mỗi lần nhận.
  const key = board.join();
  const [seen, setSeen] = useState({ key, board, before: null as string[] | null });
  if (seen.key !== key) setSeen({ key, board, before: seen.board });
  const taken = last ? seen.before?.[last.to] : '';
  const dragged = useRef(''); // nước tự kéo tay thì không trượt lại từ đầu
  const drag = useDrag((from, px, py) => {
    const [x, y] = me === 1 ? [cols - px, rows - py] : [px, py];
    if (x < 0 || y < 0 || x >= cols || y >= rows) return;
    const to = Math.floor(y) * cols + Math.floor(x);
    const hits = legal.filter((m) => m.from === from && m.to === to);
    if (hits.length > 1) setPromo(hits);
    else if (hits[0]) { dragged.current = `${from}-${to}`; go(hits[0]); }
  }, `${last?.from}-${last?.to}-${turn}`);

  useEffect(() => {
    if (last) feedback(over ? 'win' : 'step');
    setPromo([]);
  }, [last?.from, last?.to, turn, over]);

  const botTurn = !over && isBot(turn);
  const playable = !over && !botTurn && (me === null || me === turn);
  useBrain(brain, state, moves, isBot);

  const targets = legal.filter((m) => m.from === drag.active);
  const lost = (side: number) => {
    const left = [...board];
    return initial.filter((p) => {
      if (!p || sideOf(p) !== side) return false;
      const i = left.indexOf(p);
      if (i < 0) return true;
      left.splice(i, 1);
      return false;
    });
  };
  // Chung một máy: quân đi sau quay mặt về người ngồi đối diện. Trong phòng: xoay bàn cho bên đi sau.
  const facing = (p: string) => ((me === null ? sideOf(p) === 1 && !(isBot(1) && !isBot(0)) : me === 1) ? <g transform="rotate(180)">{piece(p)}</g> : piece(p));
  const flip = me === 1;

  const seat = (side: number) => ({
    at: side === 0 ? ('b' as const) : ('t' as const),
    active: !over && side === turn,
    content: (
      <>
        <p className="status" aria-live="polite">
          {over ? (winner === null ? tr('Hoà!') : winner === side ? tr('Bạn thắng!') : tr('Bạn thua'))
            : side !== turn ? names[side]
            : me !== null && me !== side ? tr('{0}: đang đi…', names[side])
            : isBot(side) ? tr('{0}: máy đang nghĩ…', names[side])
            : check ? tr('{0}: đang bị chiếu!', names[side]) : tr('{0}: đến lượt bạn', names[side])}
        </p>
        <svg className="captured" viewBox="0 0 16 1" preserveAspectRatio="xMidYMid meet" aria-label={tr('Quân đã ăn')}>
          {lost(1 - side).map((p, i) => <g key={i} transform={`translate(${i + 0.5} .5)`}>{piece(p)}</g>)}
        </svg>
        {side === turn && playable && promo.length > 0 && (
          <div className="row">
            {promo.map((m) => (
              <button key={m.promo} className="big small" onClick={() => go(m)}>
                {{ q: tr('Hậu'), r: 'Xe', b: tr('Tượng'), n: tr('Mã') }[m.promo!]}
              </button>
            ))}
          </div>
        )}
        {over && (me === null || (me === 0 && side === 0)) && <button className="big small" onClick={rematch}>{tr('Chơi lại')}</button>}
      </>
    ),
  });

  return (
    <Table me={me} seats={[seat(0), seat(1)]}>
      <svg viewBox={`0 0 ${cols} ${rows}`} className="board grid-board" role="img" aria-label={tr('Bàn cờ')} {...drag.props}>
        <g transform={flip ? `rotate(180 ${cols / 2} ${rows / 2})` : undefined}>
        {background}
        {board.map((p, i) => {
          const x = i % cols;
          const y = Math.floor(i / cols);
          const mine = playable && p && sideOf(p) === turn;
          return (
            <g key={i} transform={`translate(${x} ${y})`} data-piece={mine ? i : undefined} data-cell={i}>
              <rect width={1} height={1} fill={i === drag.active ? '#f5d90a99' : i === last?.from || i === last?.to ? '#f5d90a44' : 'transparent'} />
              {i === last?.to && taken && <g transform="translate(.5 .5)"><g key={key} className="taken">{facing(taken)}</g></g>}
              {p && drag.held?.id !== i && (
                <g transform="translate(.5 .5)">
                  {i === last?.to ? (
                    <g key={`${last.from}-${last.to}-${turn}`} className={dragged.current === `${last.from}-${last.to}` ? 'drop' : 'slide'}
                      style={{ '--dx': `${(last.from % cols) - x}px`, '--dy': `${Math.floor(last.from / cols) - y}px` } as CSSProperties}>{facing(p)}</g>
                  ) : facing(p)}
                </g>
              )}
              {targets.some((m) => m.to === i) && <circle cx={0.5} cy={0.5} r={p ? 0.46 : 0.16} className={p ? 'capture' : 'dot'} />}
            </g>
          );
        })}
        {drag.held && (
          <g className="lifted" transform={`translate(${flip ? cols - drag.held.x : drag.held.x} ${flip ? rows - drag.held.y : drag.held.y}) scale(1.4)`}>{facing(board[drag.held.id]!)}</g>
        )}
        </g>
      </svg>
    </Table>
  );
}
