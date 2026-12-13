'use client';
// Chuyền máy: mỗi người giữ nút để xem vai của mình.
import { useState } from 'react';
import { unlockAudio } from '../../lib/feedback';
import { ROLES } from '../../lib/ma-soi/roles';
import type { State } from '../../lib/ma-soi/rules';
import type { Moves } from '../shell';

export function Deal({ state, moves }: { state: State; moves: Moves }) {
  const [held, setHeld] = useState(false);
  const [looked, setLooked] = useState(false);
  const role = ROLES[state.roles[state.viewing]!];
  const show = () => { unlockAudio(); setHeld(true); setLooked(true); };
  const hide = () => setHeld(false);
  return (
    <div className="ms">
      <p className="ms-gold">Chia vai · người {state.viewing + 1} trong {state.players}</p>
      <h2>Đưa máy cho Người {state.viewing + 1}</h2>
      <div className="ms-card">
        {held ? (
          <>
            <strong className={role.side === 'village' ? 'ms-gold' : 'ms-red'}>{role.name}</strong>
            <p>{role.hint}</p>
          </>
        ) : <h2>Vai đang úp</h2>}
      </div>
      <button className="ms-button gold ms-hold" onPointerDown={show} onPointerUp={hide} onPointerLeave={hide} onPointerCancel={hide}
        onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') show(); }} onKeyUp={hide} onBlur={hide}
        onContextMenu={(e) => e.preventDefault()}>
        Giữ để xem vai
      </button>
      <button className="ms-button" disabled={!looked} onClick={() => moves.seen!()}>Xong, úp lại</button>
    </div>
  );
}
