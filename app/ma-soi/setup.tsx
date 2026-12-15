'use client';
// Chọn bộ bài trước khi chia.
import { tr } from '../../lib/i18n';
import { useState } from 'react';
import { unlockAudio } from '../../lib/feedback';
import { ROLE_IDS, ROLES, type Role, type Side } from '../../lib/ma-soi/roles';
import { configError, defaultConfig, type State } from '../../lib/ma-soi/rules';
import type { Moves } from '../shell';

const SIDES: [Side, string][] = [['wolf', tr('Phe sói')], ['village', tr('Phe dân')], ['solo', tr('Phe thứ ba')]];

export function Setup({ state, moves }: { state: State; moves: Moves }) {
  const [config, setConfig] = useState(state.config);
  const { cards } = config;
  const count = (role: Role) => cards.filter((c) => c === role).length;
  const error = configError(state.players, cards);
  const set = (role: Role, n: number) =>
    setConfig({ ...config, cards: [...cards.filter((c) => c !== role), ...Array<Role>(n).fill(role)] });

  return (
    <div className="ms-setup">
      <h2>{tr('Chọn vai · {0} người', state.players)}</h2>
      {SIDES.map(([side, title]) => (
        <section key={side}>
          <h3>{title}</h3>
          {ROLE_IDS.filter((r) => ROLES[r].side === side).map((role) => {
            const { name, hint, max = 1, size = 1 } = ROLES[role] as { name: string; hint: string; max?: number; size?: number };
            const n = count(role);
            return (
              <div key={role} className={`ms-role${n ? ' on' : ''}`}>
                <span><strong>{name}</strong><small>{hint}</small></span>
                <button aria-label={tr('Bớt {0}', name)} disabled={!n} onClick={() => set(role, n - size)}>−</button>
                <b>{n}</b>
                <button aria-label={tr('Thêm {0}', name)} disabled={n >= max} onClick={() => set(role, n + size)}>+</button>
              </div>
            );
          })}
        </section>
      ))}
      <label><input type="checkbox" checked={config.captain} onChange={(e) => setConfig({ ...config, captain: e.target.checked })} />{tr(' Bầu trưởng làng')}</label>
      <label><input type="checkbox" checked={config.reveal} onChange={(e) => setConfig({ ...config, reveal: e.target.checked })} />{tr(' Lật vai người bị loại')}</label>
      <div className="ms-deal">
        <p className={error ? 'ms-red' : 'ms-gold'}>
          {error ?? tr('Đủ {0} lá{1}.', cards.length, count('thief') ? tr(' (2 lá dư cho ăn trộm)') : '')}
        </p>
        <button className="ms-button" onClick={() => setConfig(defaultConfig(state.players))}>{tr('Bộ gợi ý')}</button>
        <button className="ms-button gold" disabled={!!error} onClick={() => { unlockAudio(); moves.deal!(config); }}>{tr('Chia vai')}</button>
      </div>
    </div>
  );
}
