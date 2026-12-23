'use client';
// Bàn tròn: ghế Người 1 ở dưới, đi theo chiều kim đồng hồ; `children` ở giữa bàn.
import { tr } from '../../lib/i18n';
import { who } from '../../lib/names';
import { createContext, useContext, type ReactNode } from 'react';
import { feedback, unlockAudio } from '../../lib/feedback';
import { ROLES } from '../../lib/ma-soi/roles';
import type { State } from '../../lib/ma-soi/rules';

/** Ghế nào là máy chơi thay (người quản trò thấy chữ "máy" cạnh tên). */
export const Bots = createContext<(seat: number) => boolean>(() => false);
export const useBots = () => useContext(Bots);

export function Ring({ state, picked = [], allowed = [], onPick, children }: {
  state: State;
  picked?: number[]; // ghế đang được tô
  allowed?: number[]; // ghế chạm được
  onPick?: (seat: number) => void;
  children: ReactNode;
}) {
  const n = state.players;
  const isBot = useBots();
  return (
    <div className={`ms-ring${n > 12 ? ' many' : ''}`}>
      {state.alive.map((alive, i) => {
        const angle = (i * 2 * Math.PI) / n;
        const shown = state.over || (!alive && state.config.reveal) || (state.idiotShown && state.roles[i] === 'idiot');
        return (
          <button key={i} data-seat={i} className={`ms-seat${picked.includes(i) ? ' picked' : !alive ? ' out' : ''}`}
            style={{ left: `${50 - 41 * Math.sin(angle)}%`, top: `${50 + 43 * Math.cos(angle)}%` }}
            disabled={!onPick || !allowed.includes(i)} aria-pressed={picked.includes(i)}
            onClick={() => { unlockAudio(); feedback('step'); onPick?.(i); }}>
            {who(i)}
            {isBot(i) && <small>{tr('(máy)')}</small>}
            {state.captain === i && <small className="ms-gold">{tr('Trưởng làng')}</small>}
            {!alive && !shown && <small>{tr('Đã bị loại')}</small>}
            {shown && <small>{ROLES[state.roles[i]!].name}</small>}
          </button>
        );
      })}
      <div className="ms-mid">{children}</div>
    </div>
  );
}
