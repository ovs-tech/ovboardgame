'use client';

import { tr } from '../../lib/i18n';
import { who } from '../../lib/names';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { feedback } from '../../lib/feedback';
import { brain } from '../../lib/o-an-quan/bot';
import { OAnQuan } from '../../lib/o-an-quan/game';
import { isQuan, sow, squaresOf, type State, type Step } from '../../lib/o-an-quan/rules';
import { useBrain } from '../bot';
import { still } from '../box-fx';
import { Shell, type Moves } from '../shell';
import { Table } from '../table';

const RULES = [
  tr('Mỗi người 5 ô dân, mỗi ô 5 quân. Hai đầu là ô quan, mỗi quan đáng 10 điểm.'),
  tr('Tới lượt, chạm một ô dân của mình rồi chọn chiều để rải, mỗi ô một quân.'),
  tr('Rải hết: ô kế còn quân thì bốc rải tiếp (trừ ô quan). Ô kế trống, ô sau nó có quân thì ăn, được ăn liên tiếp.'),
  tr('Quan non (ô quan dưới 5 dân) chưa được ăn.'),
  tr('Hết dân bên mình thì lấy 5 quân đã ăn rải lại. Hết cả hai quan thì ai thu quân bên nấy, nhiều điểm thắng.'),
  tr('Giằng co quá 200 lượt thì thu quân tính điểm luôn.'),
];

// Toạ độ từng ô trên bàn 7×2.
const spot = (i: number) =>
  i === 0 ? [0, 0] : i === 6 ? [6, 0] : i < 6 ? [i, 1] : [12 - i, 0];

/** Diễn lại nước vừa đi từng viên một: trả về nhịp đang hiện, null là đã xong. */
function useSowing(state: State) {
  const before = useRef(state);
  const [play, setPlay] = useState<{ steps: Step[]; i: number } | null>(null);
  useLayoutEffect(() => {
    const prev = before.current;
    before.current = state;
    // Chỉ diễn đúng nước kế tiếp; mở lại trang hay ván mới thì đặt thẳng.
    if (prev === state) return;
    const steps: Step[] = [];
    if (state.last && state.moves === prev.moves + 1 && !still()) sow(prev, state.last.from, state.last.dir, (s) => steps.push(s));
    setPlay(steps.length ? { steps, i: 0 } : null);
  }, [state.moves]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!play) return;
    const { kind } = play.steps[play.i]!;
    feedback(kind === 'take' ? 'capture' : kind === 'drop' ? 'step' : 'place');
    const timer = setTimeout(() => setPlay(play.i + 1 < play.steps.length ? { ...play, i: play.i + 1 } : null),
      kind === 'drop' ? 190 : kind === 'pick' ? 320 : 520);
    return () => clearTimeout(timer);
  }, [play]);
  return play && play.steps[play.i]!;
}

function Round({ state, moves, rematch, isBot, me }: { state: State; moves: Moves; rematch: () => void; isBot: (seat: number) => boolean; me: number | null }) {
  const { turn, over, winner, path } = state;
  const step = useSowing(state);
  const { dan, quan, score } = step ?? state;
  const [picked, setPicked] = useState<number | null>(null);
  useEffect(() => setPicked(null), [turn]);
  const done = over && !step;
  useEffect(() => { if (done) feedback('win'); }, [done]);
  useBrain(brain, state, moves, isBot, !!step);

  const playable = !over && !step && !isBot(turn) && (me === null || me === turn);

  const seat = (p: number) => ({
    at: p === 0 ? ('b' as const) : ('t' as const),
    active: !over && turn === p,
    content: (
      <>
        <p className="status">{tr('{0}{1} · {2} điểm{3}', who(p), isBot(p) && tr(' (máy)'), score[p], done && (winner === null ? tr(' · Hoà') : winner === p ? tr(' · Thắng!') : ''))}</p>
        {/* Giữ sẵn chiều cao hàng nút, để bàn không xê dịch khi nút hiện ra hay đổi lượt. */}
        <div className="oaq-act">{playable && turn === p && (picked === null ? <p className="hint">{tr('Chạm một ô của bạn')}</p> : (
          <div className="row">
            {/* Người ngồi trên nhìn bàn lộn ngược nên trái/phải đổi chiều rải. */}
            <button className="big small" onClick={() => moves.move!(picked, -1)}>{tr('← Rải trái')}</button>
            <button className="big small" onClick={() => moves.move!(picked, 1)}>{tr('Rải phải →')}</button>
          </div>
        ))}</div>
        {done && p === 0 && !me && <button className="big small" onClick={rematch}>{tr('Chơi lại')}</button>}
      </>
    ),
  });

  return (
    <Table me={me} seats={[seat(0), seat(1)]}>
      <svg viewBox="0 0 7 2" className="board grid-board oaq-board" role="img" aria-label={tr('Bàn ô ăn quan')}>
        {dan.map((n, i) => {
          // Trong phòng, người thứ hai thấy hàng của mình ở dưới.
          const [sx, sy] = spot(i) as [number, number];
          const [x, y] = me === 1 ? [6 - sx, isQuan(i) ? 0 : 1 - sy] : [sx, sy];
          const mine = playable && squaresOf(turn).includes(i) && n > 0;
          return (
            <g key={i} transform={`translate(${x} ${y})`} onClick={mine ? () => setPicked(i) : undefined}>
              <rect width={1} height={isQuan(i) ? 2 : 1} rx={isQuan(i) ? 0.4 : 0.05}
                fill={i === picked || (step && step.at === i && step.kind !== 'take') ? '#f5d90a' : step?.kind === 'take' && step.at === i ? '#e8875f' : !step && path.includes(i) ? '#f3e3bd' : '#ecdcbc'} stroke="#2a1d16" strokeWidth={0.03} />
              {isQuan(i) && quan[i / 6] && <ellipse cx={0.5} cy={0.65} rx={0.3} ry={0.2} fill="#b83b3f" />}
              {Array.from({ length: Math.min(n, 15) }, (_, k) => (
                <circle key={k} className="drop" cx={0.2 + (k % 4) * 0.2} cy={(isQuan(i) ? 1 : 0.15) + Math.floor(k / 4) * 0.17} r={0.085} fill="#5b4636" />
              ))}
              <g key={n} className="drop"><text x={0.5} y={isQuan(i) ? 1.85 : 0.9} className="count">{n}</text></g>
            </g>
          );
        })}
        {step && (() => {
          const [sx, sy] = spot(step.at) as [number, number];
          const [x, y] = me === 1 ? [6 - sx, isQuan(step.at) ? 0 : 1 - sy] : [sx, sy];
          return (
            <g className="oaq-hand glide" style={{ transform: `translate(${x + 0.5}px, ${y + (isQuan(step.at) ? 0.6 : 0.5)}px)` }} pointerEvents="none">
              {step.kind === 'take' ? <circle r={0.3} fill="none" stroke="#c8402f" strokeWidth={0.07} className="ripple" key={step.at} /> : step.hand > 0 && (
                <>
                  <circle r={0.24} fill="#2a1d16" stroke="#fff8" strokeWidth={0.03} />
                  <text y={0.09} textAnchor="middle" fontSize={0.26} fontWeight={800} fill="#fff">{step.hand}</text>
                </>
              )}
            </g>
          );
        })()}
      </svg>
    </Table>
  );
}

export function Game() {
  return (
    <Shell game={OAnQuan} players={[2]} rules={RULES} rooms>
      {(state, moves, rematch, isBot, me) => <Round state={state} moves={moves} rematch={rematch} isBot={isBot} me={me} />}
    </Shell>
  );
}
