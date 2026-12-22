'use client';

import { tr } from '../../lib/i18n';
import { who as seatName } from '../../lib/names';
import { useEffect, useState } from 'react';
import { feedback } from '../../lib/feedback';
import { HEXES } from '../../lib/dao-hoang/board';
import { brain } from '../../lib/lap-ban/bot';
import { LapBan } from '../../lib/lap-ban/game';
import {
  actor, canGo, CENTER, COLS, HOME, MAX_LV, MAX_POWER, MAX_WORKERS, NEED, NEIGH, PEAK, RES, STARS, upgrades, type State,
} from '../../lib/lap-ban/rules';
import { useBrain } from '../bot';
import { GameLog } from '../log';
import { Shell, type Moves } from '../shell';
import { spots, Table } from '../table';

const RULES = [
  tr('Mỗi người có một thủ lĩnh và hai thợ đứng ở bản của mình. Mỗi lượt chọn một cột việc, không được chọn lại cột lượt trước.'),
  tr('Mỗi cột có phần trên và phần dưới, làm cả hai hay một cũng được. Đi: đi tối đa 2 bước, mỗi bước một ô; dưới: 1 gỗ gọi thêm thợ (tối đa 4).'),
  tr('Gom: mỗi thợ gom một thứ của ô mình đứng; dưới: 2 thứ cùng loại đổi lấy 2 xu. Rèn: thêm 2 sức; dưới: 1 xu lấy thêm một lá bài.'),
  tr('Nâng: trả 1 đá nâng một cột lên một bậc (tối đa 2 bậc mỗi cột), cột mạnh hơn; dưới: 1 lúa đổi lấy 1 xu và 1 sức.'),
  tr('Thủ lĩnh bước vào ô có thủ lĩnh khác thì đánh nhau: mỗi bên chọn sức (tối đa 5) cộng một lá bài. Cao hơn thắng, hoà thì bên giữ thắng. Bên thua về bản, bên thắng được 2 xu.'),
  tr('Đạt các mốc để lấy sao: thắng 2 trận, nâng 5 bậc, đủ 4 thợ, sức đầy 10, có 12 xu, thủ lĩnh trên đỉnh giữa bàn, giữ 4 ô đất. Ai đủ 6 sao thì thắng; hết 24 lượt mỗi người thì ai nhiều sao nhất thắng.'),
];
const PAINT = ['#d64545', '#3d7ec9', '#f5f0e6', '#f08c2e'];
const GROUND = [...RES.map((r) => r.color), '#c9a77a', '#e4d6f0'];
const poly = (x: number, y: number) =>
  [0, 1, 2, 3, 4, 5].map((k) => `${(x + Math.cos((Math.PI / 3) * k - Math.PI / 2)).toFixed(3)},${(y + Math.sin((Math.PI / 3) * k - Math.PI / 2)).toFixed(3)}`).join(' ');
/** Chỗ đứng của quân thứ `k` trong một ô. */
const slot = (k: number): [number, number] => [[0, 0.1], [-0.36, 0.3], [0.36, 0.3], [-0.36, -0.2], [0.36, -0.2], [0, -0.45]][k % 6] as [number, number];

/** Chọn sức bằng nút cộng trừ và một lá bài, rồi xác nhận. */
function Duel({ me, label, onDone }: { me: State['players'][number]; label: string; onDone: (pow: number, card: number) => void }) {
  const [pow, setPow] = useState(0);
  const [card, setCard] = useState(0);
  const max = Math.min(me.suc, 5);
  return (
    <>
      <div className="row">
        <button className="chip-btn" disabled={pow <= 0} onClick={() => setPow(pow - 1)}>−</button>
        <span className="hint">{tr('Sức {0}/{1}', pow, max)}</span>
        <button className="chip-btn" disabled={pow >= max} onClick={() => setPow(pow + 1)}>+</button>
      </div>
      <div className="row">
        {me.cards.map((c, i) => <button key={i} className="chip-btn" aria-pressed={card === c} onClick={() => setCard(card === c ? 0 : c)}>{tr('Bài {0}', c)}</button>)}
      </div>
      <button className="big small primary" onClick={() => onDone(pow, card)}>{label} ({pow + card})</button>
    </>
  );
}

function Round({ state, moves, rematch, isBot, me: seatHere }: { state: State; moves: Moves; rematch: () => void; isBot: (seat: number) => boolean; me: number | null }) {
  const own = (p: number) => (seatHere === null ? !isBot(p) : p === seatHere);
  const { turn, phase, players, over, winner, log, col, left, battle } = state;
  const [sel, setSel] = useState<number | null>(null);
  const who = actor(state);
  const places = spots(players.length);
  useEffect(() => { setSel(null); }, [turn, col, phase]);
  useEffect(() => { if (log) feedback(over ? 'win' : 'step'); }, [log, over]);
  useBrain(brain, state, moves, isBot);

  const human = !over && !isBot(who) && own(who);
  const me = players[turn]!;
  const targets = human && sel !== null && phase === 'act' ? NEIGH[sel === 0 ? me.leader : me.workers[sel - 1]!]!.filter((h) => canGo(state, sel, h)) : [];

  const panel = (p: number) => {
    const pl = players[p]!;
    if (phase === 'attack') return <><p className="hint">{tr('Đánh {0}: chọn sức và bài', seatName(battle!.def))}</p><Duel me={pl} label={tr('Đánh')} onDone={(a, b) => moves.fight!(a, b)} /></>;
    if (phase === 'defend') return <><p className="hint">{tr('{0} đánh bạn ({1}): chọn sức và bài', seatName(turn), battle!.pow + battle!.card)}</p><Duel me={pl} label={tr('Đỡ đòn')} onDone={(a, b) => moves.defend!(a, b)} /></>;
    if (phase === 'pick') {
      return (
        <>
          <p className="hint">{tr('Chọn một cột việc')}</p>
          <div className="row">
            {COLS.map((c, i) => <button key={c} className="chip-btn" disabled={pl.last === i} onClick={() => moves.pick!(i)}>{c}</button>)}
          </div>
        </>
      );
    }
    const lv = pl.lv[col]!;
    return (
      <>
        <p className="hint">{tr('Cột {0} (bậc {1})', COLS[col], lv)}{col === 0 && tr(' · còn {0} bước: chạm quân rồi chạm ô sáng', left)}</p>
        <div className="row">
          {col === 1 && <button className="chip-btn" disabled={state.top} onClick={() => moves.gom!()}>{tr('Gom')}</button>}
          {col === 2 && <button className="chip-btn" disabled={state.top} onClick={() => moves.forge!()}>{tr('Thêm sức')}</button>}
          {col === 3 && COLS.map((c, i) => (
            <button key={c} className="chip-btn" disabled={state.top || pl.lv[i]! >= MAX_LV || pl.res[2]! < 1} onClick={() => moves.upgrade!(i)}>{tr('Nâng {0}', c)}</button>
          ))}
        </div>
        <div className="row">
          {col === 0 && <button className="chip-btn" disabled={state.low || pl.res[1]! < 1 || pl.workers.length >= MAX_WORKERS} onClick={() => moves.low!()}>{tr('Gọi thợ (1 gỗ)')}</button>}
          {col === 1 && RES.map((r, i) => <button key={r.name} className="chip-btn" disabled={state.low || pl.res[i]! < 2} onClick={() => moves.low!(i)}>{tr('Bán 2 {0}', r.name)}</button>)}
          {col === 2 && <button className="chip-btn" disabled={state.low || pl.xu < 1} onClick={() => moves.low!()}>{tr('Lấy bài (1 xu)')}</button>}
          {col === 3 && <button className="chip-btn" disabled={state.low || pl.res[0]! < 1} onClick={() => moves.low!()}>{tr('Nghỉ chân (1 lúa)')}</button>}
          <button className="chip-btn" onClick={() => moves.end!()}>{tr('Xong lượt')}</button>
        </div>
      </>
    );
  };

  // Quân của mọi người, gom theo ô để chia chỗ đứng.
  const crowd: { p: number; unit: number }[][] = HEXES.map(() => []);
  players.forEach((pl, p) => { crowd[pl.leader]!.push({ p, unit: 0 }); pl.workers.forEach((w, k) => crowd[w]!.push({ p, unit: k + 1 })); });

  return (
    <Table me={seatHere}
      seats={players.map((pl, p) => ({
        at: places[p]!,
        color: PAINT[p],
        active: !over && p === who,
        content: (
          <>
            <p className="name">{tr('{0}{1} · {2} sao · {3} xu{4}', seatName(p), isBot(p) && tr(' (máy)'), pl.stars.length, pl.xu, winner === p && tr(' · Thắng!'))}</p>
            <p className="hint">{tr('Sức {0} · bài {1} · nâng {2}', pl.suc, pl.cards.join(',') || '—', upgrades(pl))} · {RES.map((r, i) => `${r.name} ${pl.res[i]}`).join(' ')}</p>
            {pl.stars.length > 0 && <p className="hint">{pl.stars.map((s) => STARS[s]).join(', ')}</p>}
            {!over && own(p) && p === who && panel(p)}
            {over && p === 0 && !seatHere && <button className="big small" onClick={rematch}>{tr('Ván mới')}</button>}
          </>
        ),
      }))}>
      <GameLog lines={[log]} />
      <p className="hint">{tr('Đủ {0} sao thì thắng', NEED)}</p>
      <svg viewBox="-3.9 -3.6 7.8 7.2" className="island" role="img" aria-label={tr('Vùng núi')}>
        {HEXES.map((h, i) => {
          const t = state.terrain[i]!;
          const owner = t === HOME ? state.homes.indexOf(i) : -1;
          return (
            <g key={i}>
              <polygon points={poly(h.x, h.y)} fill={owner >= 0 ? PAINT[owner] : GROUND[t]} fillOpacity={owner >= 0 ? 0.55 : 1} stroke="#f8efe0" strokeWidth={0.05} />
              {t === 0 && <path d={`M${h.x - 0.3} ${h.y + 0.35}v-0.5M${h.x} ${h.y + 0.35}v-0.7M${h.x + 0.3} ${h.y + 0.35}v-0.5`} stroke="#8a6a12" strokeWidth={0.08} strokeLinecap="round" />}
              {t === 1 && <path d={`M${h.x - 0.35} ${h.y + 0.35}l0.35-0.8l0.35 0.8zM${h.x - 0.15} ${h.y - 0.05}l0.15-0.4l0.15 0.4z`} fill="#245233" />}
              {t === 2 && <path d={`M${h.x - 0.45} ${h.y + 0.35}l0.3-0.6l0.2 0.25l0.3-0.5l0.4 0.85z`} fill="#5a5f68" />}
              {t === 3 && <path d={`M${h.x - 0.4} ${h.y + 0.1}q0.2-0.2 0.4 0t0.4 0M${h.x - 0.4} ${h.y + 0.3}q0.2-0.2 0.4 0t0.4 0`} fill="none" stroke="#2f7f93" strokeWidth={0.07} />}
              {t === PEAK && <path d={`M${h.x - 0.5} ${h.y + 0.4}l0.5-1l0.5 1zM${h.x - 0.12} ${h.y - 0.45}l0.12-0.2l0.12 0.2z`} fill="#fff" stroke="#6b5a8a" strokeWidth={0.05} />}
              {t === HOME && <path d={`M${h.x - 0.35} ${h.y + 0.4}v-0.5l0.35-0.35l0.35 0.35v0.5z`} fill="#fff6df" stroke="#2a1d16" strokeWidth={0.04} />}
              {targets.includes(i) && <polygon points={poly(h.x, h.y)} fill="#f5d90a" fillOpacity={0.45} stroke="#f5d90a" strokeWidth={0.08} onClick={() => moves.go!(sel!, i)} />}
            </g>
          );
        })}
        {/* Thứ tự vẽ cố định theo người và quân, để quân đổi ô thì trượt tới. */}
        {crowd.flatMap((list, i) => list.map((u, k) => ({ ...u, i, k }))).sort((a, b) => a.p - b.p || a.unit - b.unit).map(({ p, unit, i, k }) => {
          const [dx, dy] = slot(k);
          const x = HEXES[i]!.x + dx;
          const y = HEXES[i]!.y + dy;
          const mine = human && p === turn && phase === 'act' && col === 0 && left > 0;
          const chosen = mine && sel === unit;
          return (
            <g key={`${p}-${unit}`} className="glide" onClick={mine ? () => setSel(chosen ? null : unit) : undefined}
              style={{ transform: `translate(${x}px, ${y}px)`, cursor: mine ? 'pointer' : undefined }}>
              {unit === 0
                ? <circle r={0.2} fill={PAINT[p]} stroke={chosen ? '#f5d90a' : '#2a1d16'} strokeWidth={chosen ? 0.09 : 0.05} />
                : <rect x={-0.11} y={-0.11} width={0.22} height={0.22} fill={PAINT[p]} stroke={chosen ? '#f5d90a' : '#2a1d16'} strokeWidth={chosen ? 0.09 : 0.04} />}
              {unit === 0 && <path d={`M0 ${-0.12}l0.04 0.09h0.09l-0.07 0.06l0.03 0.09l-0.09-0.05l-0.09 0.05l0.03-0.09l-0.07-0.06h0.09z`} fill="#fff" />}
            </g>
          );
        })}
        {state.terrain[CENTER] === PEAK && <circle cx={HEXES[CENTER]!.x} cy={HEXES[CENTER]!.y} r={0.9} fill="none" stroke="#f5d90a" strokeWidth={0.04} strokeDasharray="0.12 0.1" />}
      </svg>
      <p className="hint">{tr('Thợ tối đa {0}, sức tối đa {1}', MAX_WORKERS, MAX_POWER)}</p>
    </Table>
  );
}

export function Game() {
  return (
    <Shell game={LapBan} rules={RULES} rooms>
      {(state, moves, rematch, isBot, me) => <Round state={state} moves={moves} rematch={rematch} isBot={isBot} me={me} />}
    </Shell>
  );
}
