'use client';

import { tr } from '../../lib/i18n';
import { useEffect, useState } from 'react';
import { feedback } from '../../lib/feedback';
import { brain } from '../../lib/ban-thuyen/bot';
import { BanThuyen } from '../../lib/ban-thuyen/game';
import { afloat, complete, NAMES, placed, SHIPS, SIZE, type State } from '../../lib/ban-thuyen/rules';
import { who } from '../../lib/names';
import { useBrain } from '../bot';
import { Peek } from '../peek';
import { Shell, type Moves } from '../shell';
import { Table } from '../table';

const RULES = [
  tr('Mỗi người có một biển 10×10 và 5 thuyền (dài 5, 4, 3, 3, 2 ô). Xếp thuyền theo hàng ngang hoặc dọc, không chồng nhau, rồi bấm Xong. Máy không cho đối phương thấy.'),
  tr('Xếp bằng cách chọn thuyền, bấm Xoay nếu cần, rồi chạm ô đặt đầu thuyền. Chạm thuyền đã đặt để dời.'),
  tr('Mỗi lượt bắn một ô trên biển đối phương: chấm trắng là trượt, dấu đỏ là trúng. Trúng hay trượt đều hết lượt.'),
  tr('Thuyền bị bắn trúng đủ mọi ô thì chìm và lộ ra. Bên nào chìm hết thuyền của đối phương trước thì thắng.'),
];

/** Các thuyền đã bị bắn chìm, tính từ phần bàn đang thấy (ô trúng mới có số thuyền). */
const sunkOf = (fleet: number[], hits: number[]) =>
  SHIPS.map((len, k) => hits.filter((h, i) => h === 2 && fleet[i] === k + 1).length === len);

/** Một biển 10×10. `fleet` chỉ gồm thuyền được phép hiện. */
function Sea({ fleet, hits, last, onTap, flip, small }: {
  fleet: number[]; hits: number[]; last?: number | null; onTap?: (at: number) => void; flip?: boolean; small?: boolean;
}) {
  const down = sunkOf(fleet, hits);
  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className={small ? 'sea mini' : 'board grid-board sea'} role="img" aria-label={tr('Biển')}
      style={flip ? { rotate: '180deg' } : undefined}>
      <rect className="board-base" width={SIZE} height={SIZE} fill="#a9cfd4" />
      {fleet.map((id, i) => {
        const x = i % SIZE;
        const y = Math.floor(i / SIZE);
        const h = hits[i];
        const wreck = id > 0 && down[id - 1];
        return (
          <g key={i} transform={`translate(${x} ${y})`} data-cell={i}>
            <rect width="1" height="1" fill="none" stroke="#3d7480" strokeWidth=".04" />
            {id > 0 && <rect className="drop" x=".06" y=".06" width=".88" height=".88" rx=".16" fill={wreck ? '#5b2b2b' : '#2f4858'} stroke="#161f26" strokeWidth=".06" />}
            {i === last && <circle cx=".5" cy=".5" r=".3" className="ripple" />}
            {h === 1 && <circle className="drop" cx=".5" cy=".5" r=".14" fill="#fffaf0" stroke="#22160f" strokeWidth=".04" />}
            {h === 2 && <path className="drop" d="M.25 .25L.75 .75M.75 .25L.25 .75" stroke="#e5484d" strokeWidth=".14" strokeLinecap="round" />}
            {i === last && <rect width="1" height="1" fill="none" stroke="#f5d90a" strokeWidth=".08" />}
            {onTap && <rect width="1" height="1" fill="transparent" style={{ cursor: 'pointer' }} onClick={() => onTap(i)} />}
          </g>
        );
      })}
    </svg>
  );
}

function Round({ state, moves, rematch, isBot, me }: { state: State; moves: Moves; rematch: () => void; isBot: (seat: number) => boolean; me: number | null }) {
  const { phase, fleets, hits, ready, turn, last, winner, over } = state;
  const [sel, setSel] = useState<number | null>(null);
  const [vertical, setVertical] = useState(false);

  useBrain(brain, state, moves, isBot);
  useEffect(() => { if (last) feedback(over ? 'win' : hits[last.sea]![last.at] === 2 ? 'kick' : 'step'); }, [last?.sea, last?.at]);

  // Máy này đang nhìn biển của ghế nào: lúc xếp là người chưa xong, lúc bắn là người tới lượt.
  const viewer = me ?? (phase === 'xep' ? Math.max(0, ready.findIndex((r, p) => !r && !isBot(p))) : turn);
  const own = (p: number) => (me === null ? !isBot(p) : p === me);
  const arranging = phase === 'xep' && !ready[viewer]! && own(viewer);
  const mine = fleets[viewer]!;
  const done = placed(mine);
  const cur = sel ?? (done.indexOf(false) < 0 ? null : done.indexOf(false));
  const flip = me === null && viewer === 1;

  const arrange = (at: number) => {
    const id = mine[at]!;
    if (id > 0) { // chạm thuyền đã đặt: nhấc nó lên để dời
      setSel(id - 1);
      const first = mine.indexOf(id);
      setVertical(mine[first + SIZE] === id);
      return;
    }
    if (cur === null) return;
    const x = Math.min(at % SIZE, vertical ? SIZE : SIZE - SHIPS[cur]!);
    const y = Math.min(Math.floor(at / SIZE), vertical ? SIZE - SHIPS[cur]! : SIZE);
    moves.place!(viewer, cur, y * SIZE + x, vertical);
    setSel(null);
  };
  const fireAt = (at: number) => moves.fire!(at);
  const aiming = phase === 'ban' && !over && !isBot(turn) && (me === null || me === turn);

  // Biển đối phương: chỉ hiện thuyền đã trúng (một máy chung không lọc state nên tự che ở đây), hết ván thì hiện hết.
  const foe = 1 - viewer;
  const radar = over ? fleets[foe]! : fleets[foe]!.map((c, i) => (hits[foe]![i] === 2 ? c : 0));

  const seat = (p: number) => ({
    at: p === 0 ? ('b' as const) : ('t' as const),
    active: !over && (phase === 'ban' ? p === turn : p === viewer && !ready[p]),
    content: (
      <>
        <p className="name">{who(p)}{isBot(p) && tr(' (máy)')}{phase === 'ban' && tr(' · còn {0} thuyền', afloat(state, p))}</p>
        {over ? (
          <>
            <p className="status">{winner === p ? tr('Thắng!') : tr('Thua')}</p>
            {p === 0 && (me === null || me === 0) && <button className="big small" onClick={rematch}>{tr('Ván mới')}</button>}
          </>
        ) : phase === 'xep' ? (
          arranging && p === viewer ? (
            <>
              <div className="row fleet-tray">
                {SHIPS.map((len, k) => (
                  <button key={k} className="big small ship" aria-pressed={cur === k} onClick={() => setSel(k)} title={NAMES[k]}>
                    {Array.from({ length: len }, (_, i) => <i key={i} className="blk" />)}{done[k] && <b>✓</b>}
                  </button>
                ))}
              </div>
              <div className="row">
                <button className="big small" onClick={() => setVertical(!vertical)}>Xoay {vertical ? '↕' : '↔'}</button>
                <button className="big small" onClick={() => { moves.randomize!(p); setSel(null); }}>{tr('Ngẫu nhiên')}</button>
                <button className="big small" onClick={() => { moves.clear!(p); setSel(null); }}>{tr('Xếp lại')}</button>
                <button className="big small" disabled={!complete(mine)} onClick={() => moves.ready!(p)}>{tr('Xong')}</button>
              </div>
            </>
          ) : <p className="hint">{ready[p] ? tr('Đã xếp xong') : isBot(p) ? tr('Máy đang xếp…') : tr('Chờ xếp thuyền')}</p>
        ) : (
          <>
            <p className="status" aria-live="polite">
              {p !== turn ? '' : isBot(p) ? tr('Máy đang ngắm…') : me !== null && me !== p ? tr('Đang ngắm…') : tr('Chạm một ô để bắn')}
            </p>
            {own(p) && (() => {
              const mini = <Sea small fleet={fleets[p]!} hits={hits[p]!} last={last?.sea === p ? last.at : null} />;
              // Không có người thứ hai nhìn vào máy (chơi với máy, hoặc phòng nhiều máy) thì mở sẵn để vừa bắn vừa theo dõi biển mình.
              return me !== null || isBot(1 - p)
                ? <div className="mini-open" aria-label={tr('Xem thuyền mình')}>{mini}</div>
                : <Peek turnKey={turn} label={tr('Xem thuyền mình')}>{mini}</Peek>;
            })()}
          </>
        )}
      </>
    ),
  });

  return (
    <Table me={me} seats={[seat(0), seat(1)]}>
      {phase === 'xep'
        ? <Sea fleet={mine} hits={hits[viewer]!} flip={flip} onTap={arranging ? arrange : undefined} />
        : <Sea fleet={radar} hits={hits[foe]!} last={last?.sea === foe ? last.at : null} flip={flip} onTap={aiming ? fireAt : undefined} />}
      {phase === 'xep' && !arranging && me !== null && <p className="hint">{tr('Chờ đối thủ xếp thuyền')}</p>}
    </Table>
  );
}

export function Game() {
  return (
    <Shell game={BanThuyen} players={[2]} rules={RULES} rooms>
      {(state, moves, rematch, isBot, me) => <Round state={state} moves={moves} rematch={rematch} isBot={isBot} me={me} />}
    </Shell>
  );
}
