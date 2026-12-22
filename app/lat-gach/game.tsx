'use client';

import { tr } from '../../lib/i18n';
import { who } from '../../lib/names';
import { useEffect, useState } from 'react';
import { feedback } from '../../lib/feedback';
import { brain } from '../../lib/lat-gach/bot';
import { LatGach } from '../../lib/lat-gach/game';
import { colOf, COLORS, FIRST, fits, type Board, type State } from '../../lib/lat-gach/rules';
import { useBrain } from '../bot';
import { Shell, type Moves } from '../shell';
import { spots, Table } from '../table';

const RULES = [
  tr('Tới lượt, lấy hết gạch một màu ở một đĩa (phần còn lại dồn ra giữa) hoặc ở giữa bàn.'),
  tr('Đặt vào một hàng chờ cùng màu; hàng thứ n chứa n viên. Thừa thì rơi xuống sàn, bị trừ điểm.'),
  tr('Ai lấy ở giữa đầu tiên được đi trước vòng sau nhưng viên đánh dấu nằm trên sàn.'),
  tr('Hết gạch: hàng chờ đầy chuyển một viên lên tường, được điểm theo số viên liền kề ngang dọc.'),
  tr('Hết ván khi có người đủ một hàng ngang. Thưởng: hàng +2, cột +7, đủ 5 viên một màu +10.'),
];
const tile = (t: number, key: number, onClick?: () => void, on?: boolean) => (
  <button key={key} className="tile-btn" style={{ background: COLORS[t] ?? '#fff', color: '#2a1d16' }} aria-label={tr('Gạch màu {0}', t + 1)} aria-pressed={on} disabled={!onClick} onClick={onClick}>
    {t === FIRST ? '1' : ''}
  </button>
);

function Wall({ board, color, onRow }: { board: Board; color: number | null; onRow?: (row: number) => void }) {
  return (
    <div className="azu">
      {board.lines.map((line, row) => (
        <div key={row} className="azu-row">
          <button className="azu-line" disabled={!onRow || color === null || !fits(board, row, color)} onClick={() => onRow!(row)}>
            {Array.from({ length: row + 1 }, (_, i) => (
              <i key={i} className={i < line.n ? 'drop' : undefined} style={{ background: i < line.n ? COLORS[line.color] : undefined }} />
            ))}
          </button>
          {[0, 1, 2, 3, 4].map((col) => {
            const c = [0, 1, 2, 3, 4].find((x) => colOf(row, x) === col)!;
            return <i key={col} className={board.wall[row]![col] ? 'drop' : undefined} style={{ background: COLORS[c], opacity: board.wall[row]![col] ? 1 : 0.22 }} />;
          })}
        </div>
      ))}
    </div>
  );
}

function Round({ state, moves, rematch, isBot, me }: { state: State; moves: Moves; rematch: () => void; isBot: (seat: number) => boolean; me: number | null }) {
  const { boards, turn, factories, center, over, winners, round } = state;
  const [pick, setPick] = useState<[number, number] | null>(null); // [đĩa, màu]
  const places = spots(boards.length);
  const pieces = factories.flat().length + center.length;
  useEffect(() => setPick(null), [turn, pieces]);
  useEffect(() => { feedback(over ? 'win' : 'step'); }, [pieces, over]);
  useBrain(brain, state, moves, isBot);

  const human = !over && !isBot(turn) && (me === null || me === turn);
  const source = (tiles: number[], from: number) => (
    <div key={from} className="dish">
      {[...tiles].sort().map((t, i) => tile(t, i, human && t !== FIRST ? () => setPick([from, t]) : undefined, pick?.[0] === from && pick[1] === t))}
    </div>
  );
  const put = (row: number) => moves.take!(pick![0], pick![1], row);

  return (
    <Table me={me}
      seats={boards.map((b, p) => ({
        at: places[p]!,
        active: !over && p === turn,
        content: (
          <>
            <p className="name">{tr('{0}{1} · {2} điểm{3}', who(p), isBot(p) && tr(' (máy)'), b.score, winners.includes(p) && tr(' · Thắng!'))}</p>
            <Wall board={b} color={pick?.[1] ?? null} onRow={human && p === turn && pick ? put : undefined} />
            <div className="row">
              <span className="hint">{tr('Sàn: ')}{b.floor.length ? b.floor.map((t, i) => (t === FIRST ? <b key={i}>①</b> : <span key={i} style={{ color: COLORS[t] }}>■</span>)) : '—'}</span>
              {human && p === turn && pick && <button className="link" onClick={() => put(-1)}>{tr('Bỏ xuống sàn')}</button>}
            </div>
            {over && p === 0 && !me && <button className="big small" onClick={rematch}>{tr('Ván mới')}</button>}
          </>
        ),
      }))}>
      <p className="hint">{tr('Vòng {0}{1}', round, pick ? tr(' · chạm một hàng chờ của bạn') : '')}</p>
      <div className="dishes">{factories.map((f, i) => source(f, i))}</div>
      {source(center, -1)}
    </Table>
  );
}

export function Game() {
  return (
    <Shell game={LatGach} rules={RULES} rooms>
      {(state, moves, rematch, isBot, me) => <Round state={state} moves={moves} rematch={rematch} isBot={isBot} me={me} />}
    </Shell>
  );
}
