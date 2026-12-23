'use client';

import { tr } from '../../lib/i18n';
import { useEffect } from 'react';
import { feedback } from '../../lib/feedback';
import { brain } from '../../lib/caro/bot';
import { Caro } from '../../lib/caro/game';
import { SIZE, WIN, type State } from '../../lib/caro/rules';
import { who } from '../../lib/names';
import { useBrain } from '../bot';
import { Shell, type Moves } from '../shell';
import { Table } from '../table';

const RULES = [
  tr('Bàn {0}×{1} ô. Hai người lần lượt đánh một quân vào ô trống: người đi trước cầm X, người sau cầm O.', SIZE, SIZE),
  tr('Ai nối được {0} quân liền nhau theo hàng ngang, dọc hoặc chéo trước thì thắng. Nối nhiều hơn {1} quân cũng tính.', WIN, WIN),
  tr('Kín bàn mà chưa ai nối đủ thì hoà.'),
];
const COLORS = ['#c8402f', '#23466b'];

/** Quân X vẽ nét bút, quân O là vòng mực; toạ độ tính theo ô 1×1. */
const Mark = ({ seat }: { seat: number }) => seat === 0
  ? <path d="M.25 .25L.75 .75M.75 .25L.25 .75" stroke={COLORS[0]} strokeWidth=".12" strokeLinecap="round" fill="none" />
  : <circle cx=".5" cy=".5" r=".27" stroke={COLORS[1]} strokeWidth=".11" fill="none" />;

function Round({ state, moves, rematch, isBot, me }: { state: State; moves: Moves; rematch: () => void; isBot: (seat: number) => boolean; me: number | null }) {
  const { board, turn, last, line, winner, over } = state;
  useEffect(() => { if (last !== null) feedback(over ? 'win' : 'step'); }, [last, over]);
  useBrain(brain, state, moves, isBot);
  const playable = !over && !isBot(turn) && (me === null || me === turn);

  const seat = (p: number) => ({
    at: p === 0 ? ('b' as const) : ('t' as const),
    active: !over && p === turn,
    content: (
      <>
        <p className="name">
          <svg viewBox="0 0 1 1" width="22" height="22" style={{ verticalAlign: 'middle' }}><Mark seat={p} /></svg>{' '}
          {who(p)}{isBot(p) && tr(' (máy)')}
        </p>
        <p className="status" aria-live="polite">
          {over ? (winner === null ? tr('Hoà!') : winner === p ? tr('Thắng!') : tr('Thua'))
            : p !== turn ? '' : isBot(p) ? tr('Máy đang nghĩ…') : me !== null && me !== p ? tr('Đang đi…') : tr('Đến lượt bạn')}
        </p>
        {over && (me === null || me === 0) && p === 0 && <button className="big small" onClick={rematch}>{tr('Ván mới')}</button>}
      </>
    ),
  });

  return (
    <Table me={me} seats={[seat(0), seat(1)]}>
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="board grid-board caro" role="img" aria-label={tr('Bàn caro')}>
        <rect className="board-base" width={SIZE} height={SIZE} fill="#e9d7a8" />
        <path d={Array.from({ length: SIZE + 1 }, (_, i) => `M${i} 0V${SIZE}M0 ${i}H${SIZE}`).join('')} stroke="#7a5c36" strokeWidth=".04" />
        {board.map((c, i) => {
          const x = i % SIZE;
          const y = Math.floor(i / SIZE);
          return (
            <g key={i} transform={`translate(${x} ${y})`} data-cell={i}>
              {line?.includes(i) && <rect width="1" height="1" fill="#f5d90a99" />}
              {i === last && !line?.includes(i) && <rect width="1" height="1" fill="#f5d90a55" />}
              {c !== -1 && <g className="drop"><Mark seat={c} /></g>}
              {playable && c === -1 && <rect width="1" height="1" fill="transparent" style={{ cursor: 'pointer' }} onClick={() => moves.place!(i)} />}
            </g>
          );
        })}
        {line && (() => {
          // Ô đầu và ô cuối theo thứ tự chỉ số là hai đầu đường, ở cả bốn hướng.
          const ends = [...line].sort((a, b) => a - b);
          const at = (i: number) => `${(i % SIZE) + 0.5} ${Math.floor(i / SIZE) + 0.5}`;
          return <path className="draw" pathLength={1} d={`M${at(ends[0]!)}L${at(ends[ends.length - 1]!)}`} stroke={COLORS[winner ?? 0]} strokeWidth=".22" strokeLinecap="round" fill="none" pointerEvents="none" />;
        })()}
      </svg>
    </Table>
  );
}

export function Game() {
  return (
    <Shell game={Caro} players={[2]} rules={RULES} rooms>
      {(state, moves, rematch, isBot, me) => <Round state={state} moves={moves} rematch={rematch} isBot={isBot} me={me} />}
    </Shell>
  );
}
