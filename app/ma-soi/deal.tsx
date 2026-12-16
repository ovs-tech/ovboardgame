'use client';
// Chuyền máy: mỗi người giữ nút để xem vai của mình.
import { tr } from '../../lib/i18n';
import { Glyph } from '../card-art';
import { who } from '../../lib/names';
import { useState } from 'react';
import { unlockAudio } from '../../lib/feedback';
import { ROLES } from '../../lib/ma-soi/roles';
import type { State } from '../../lib/ma-soi/rules';
import type { Moves } from '../shell';
import { useBots } from './ring';

export function Deal({ state, moves, seat }: {
  state: State;
  moves: Moves;
  seat?: number; // trong phòng: máy này của ai
}) {
  const [held, setHeld] = useState(false);
  const [looked, setLooked] = useState(false);
  const isBot = useBots();
  const viewer = seat ?? state.viewing;
  const role = ROLES[state.roles[viewer]!];
  const show = () => { unlockAudio(); setHeld(true); setLooked(true); };
  const hide = () => setHeld(false);
  if (seat === undefined && isBot(viewer)) return <div className="ms"><h2>{tr('{0} (máy) đang xem vai…', who(viewer))}</h2></div>;
  return (
    <div className="ms">
      <p className="ms-gold">{seat === undefined ? tr('Chia vai · người {0} trong {1}', viewer + 1, state.players) : tr('Đã xem {0}/{1}', state.viewing, state.players)}</p>
      <h2>{seat === undefined ? tr('Đưa máy cho {0}', who(viewer)) : tr('Bạn là {0}', who(viewer))}</h2>
      <div className="ms-card">
        {held ? (
          <>
            <Glyph n={state.roles[viewer]!} />
            <strong className={role.side === 'village' ? 'ms-gold' : 'ms-red'}>{role.name}</strong>
            <p>{role.hint}</p>
          </>
        ) : <h2>{tr('Vai đang úp')}</h2>}
      </div>
      <button className="ms-button gold ms-hold" onPointerDown={show} onPointerUp={hide} onPointerLeave={hide} onPointerCancel={hide}
        onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') show(); }} onKeyUp={hide} onBlur={hide}
        onContextMenu={(e) => e.preventDefault()}>{tr('Giữ để xem vai')}</button>
      <button className="ms-button" disabled={!looked} onClick={() => (seat === undefined ? moves.seen!() : moves.ready!(seat))}>{tr('Xong, úp lại')}</button>
    </div>
  );
}
