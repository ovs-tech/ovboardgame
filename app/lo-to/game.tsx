'use client';

import { tr } from '../../lib/i18n';
import { who } from '../../lib/names';
import { useEffect, useState } from 'react';
import { feedback } from '../../lib/feedback';
import { LoTo } from '../../lib/lo-to/game';
import { hasKinh, type State } from '../../lib/lo-to/rules';
import { usePaused } from '../pause';
import { Shell, type Moves } from '../shell';
import { spots, Table } from '../table';

const RULES = [
  tr('Mỗi người một tờ dò: 3 hàng, mỗi hàng 5 số. Máy xổ số từ 1 đến 90.'),
  tr('Số vừa xổ có trên tờ thì tự chạm để đánh dấu. Quên thì chạm sau cũng được.'),
  tr('Đủ 5 số một hàng thì bấm KINH. Hô nhầm bị ghi một lỗi.'),
  tr('Bật "Xổ tự động" để máy xổ đều, khỏi bấm.'),
];

/** `seat` null: một máy cho cả bàn. Trong phòng: máy này chỉ có tờ của ghế `seat`, ghế 0 xổ số. */
function Round({ state, moves, rematch, isBot = () => false, seat = null }: {
  state: State; moves: Moves; rematch: () => void; isBot?: (seat: number) => boolean; seat?: number | null;
}) {
  const { tickets, marks, called, over, winner, fouls } = state;
  const [auto, setAuto] = useState(false);
  const paused = usePaused();
  const last = called[called.length - 1];
  const places = spots(tickets.length);
  const host = seat === null || seat === 0; // máy có nút xổ số và ván mới

  useEffect(() => { if (last) feedback(over ? 'win' : 'step'); }, [last, over]);
  useEffect(() => {
    if (!auto || over || paused) return;
    const t = setTimeout(() => moves.call!(), 3500);
    return () => clearTimeout(t);
  }, [auto, over, paused, last, moves]);
  // Máy chơi thay: đủ hàng thì đánh dấu và hô sau một nhịp.
  useEffect(() => {
    const p = tickets.findIndex((_, i) => isBot(i) && hasKinh(state, i));
    if (over || p < 0) return;
    const todo = tickets[p]!.filter((n) => n && called.includes(n) && !marks[p]!.includes(n));
    const t = setTimeout(() => (todo.length ? moves.mark!(p, todo[0]) : moves.kinh!(p)), 500);
    return () => clearTimeout(t);
  }, [state]);

  return (
    <Table
      seats={tickets.map((t, p) => ({
        at: seat === null ? places[p]! : 'b' as const,
        active: winner === p,
        content: (
          <>
            <p className="name">{who(p)}{isBot(p) && tr(' (máy)')}{fouls[p]! > 0 && tr(' · {0} lỗi', fouls[p])}{winner === p && ' · KINH!'}</p>
            {!isBot(p) && (
              <>
                <div className="loto">
                  {t.map((n, i) => n ? (
                    <button key={i} aria-pressed={marks[p]!.includes(n)} onClick={() => moves.mark!(p, n)}>{n}</button>
                  ) : <span key={i} />)}
                </div>
                <button className="big small primary" disabled={over} onClick={() => moves.kinh!(p)}>{tr('KINH!')}</button>
              </>
            )}
          </>
        ),
      })).filter((_, p) => seat === null || p === seat)}>
      <p className="called" aria-live="polite"><span key={last} className="pop">{last ?? '—'}</span></p>
      <p className="hint">{called.slice(-6, -1).reverse().join(' · ')}</p>
      {seat !== null && over && <p className="status">{who(winner!)} {tr('KINH!')}</p>}
      {!host ? null : over ? <button className="big small" onClick={rematch}>{tr('Ván nữa')}</button> : (
        <div className="row">
          <button className="big small primary" onClick={() => moves.call!()}>{tr('Xổ số')}</button>
          <button className="big small" aria-pressed={auto} onClick={() => setAuto(!auto)}>{auto ? tr('Dừng') : tr('Xổ tự động')}</button>
        </div>
      )}
    </Table>
  );
}

export function Game() {
  return (
    <Shell game={LoTo} players={[2, 3, 4, 5, 6]} rules={RULES} rooms>
      {(state, moves, rematch, isBot, seat) => <Round state={state} moves={moves} rematch={rematch} isBot={isBot} seat={seat} />}
    </Shell>
  );
}
