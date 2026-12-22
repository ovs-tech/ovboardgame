'use client';

import { tr } from '../../lib/i18n';
import { Glyph } from '../card-art';
import { who as seatName } from '../../lib/names';
import { useEffect, useState } from 'react';
import { actor, brain } from '../../lib/dao-hoang/bot';
import { EDGES, HEXES, VERTICES } from '../../lib/dao-hoang/board';
import { DaoHoang } from '../../lib/dao-hoang/game';
import { afford, canRoad, canVillage, COST, DESERT, DEVS, points, rate, RES, victims, type Dev, type State } from '../../lib/dao-hoang/rules';
import { feedback } from '../../lib/feedback';
import { useBrain } from '../bot';
import { GameLog } from '../log';
import { Peek } from '../peek';
import { Shell, type Moves } from '../shell';
import { spots, Table } from '../table';

const RULES = [
  tr('Đầu ván mỗi người đặt 2 làng, 2 đường: xuôi một vòng rồi ngược lại. Làng thứ hai được nhận tài nguyên quanh nó.'),
  tr('Đầu lượt đổ xúc xắc: ô trúng số phát tài nguyên, làng được 1, thành được 2.'),
  tr('Đổ 7: ai quá 7 thẻ bỏ một nửa, người đổ dời tên cướp và lấy một thẻ.'),
  tr('Đường: 1 gỗ 1 gạch. Làng: gỗ, gạch, lúa, cừu. Thành: 2 lúa 3 quặng. Thẻ phát triển: lúa, cừu, quặng.'),
  tr('Làng phải cách nhau ít nhất 2 cạnh. Đổi với ngân hàng 4 ăn 1, có cảng thì 3 hoặc 2 ăn 1; cũng được rao đổi với người khác.'),
  tr('Đường dài nhất (từ 5) và nhiều lính nhất (từ 3) mỗi thứ 2 điểm. Ai đủ 10 điểm trong lượt mình thì thắng.'),
];
const PAINT = ['#d64545', '#3d7ec9', '#f5f0e6', '#f08c2e'];
const zero = () => [0, 0, 0, 0, 0];
const show = (list: number[]) => list.map((n, r) => (n ? `${n}${RES[r]!.icon}` : '')).join(' ') || '—';

/** Chọn số lượng từng loại: chạm để thêm, quá `max` thì về 0. */
function Picker({ value, max, onChange }: { value: number[]; max: number[]; onChange: (v: number[]) => void }) {
  return (
    <div className="row bets">
      {RES.map((r, i) => (
        <button key={r.name} className="chip-btn" aria-label={r.name} onClick={() => onChange(value.map((n, k) => (k === i ? (n >= max[i]! ? 0 : n + 1) : n)))}>
          {r.icon}{value[i]}
        </button>
      ))}
    </div>
  );
}

type Tool = 'road' | 'village' | 'city' | 'trade' | null;

function Round({ state, moves, rematch, isBot, me: seatHere }: { state: State; moves: Moves; rematch: () => void; isBot: (seat: number) => boolean; me: number | null }) {
  /** Chỗ ngồi này do người đang nhìn máy điều khiển. */
  const own = (p: number) => (seatHere === null ? !isBot(p) : p === seatHere);
  const { turn, phase, players, over, winner, dice, log, offer, robber } = state;
  const [tool, setTool] = useState<Tool>(null);
  const [give, setGive] = useState(zero);
  const [want, setWant] = useState(zero);
  const [hex, setHex] = useState<number | null>(null);
  const who = actor(state);
  const places = spots(players.length);
  // Trong phòng nhiều người bỏ bài cùng lúc: người khác bỏ xong không xoá lựa chọn của mình.
  const chooser = seatHere === null ? who : 0;
  useEffect(() => { setTool(null); setHex(null); setGive(zero()); setWant(zero()); }, [turn, phase, chooser]);
  useEffect(() => { if (log) feedback(over ? 'win' : 'step'); }, [log, over]);
  useBrain(brain, state, moves, isBot);

  const human = !over && !isBot(who) && own(who);
  const acting = (p: number) => (seatHere !== null && phase === 'discard' ? players[p]!.discard > 0 : p === who);
  const roadMode = human && (phase === 'setup-road' || (phase === 'main' && (tool === 'road' || state.freeRoads > 0)));
  const villageMode = human && (phase === 'setup-village' || (phase === 'main' && tool === 'village'));
  const pickHex = (i: number) => {
    const list = victims(state, i);
    if (list.length > 1) setHex(i);
    else moves.rob!(i, list[0] ?? null);
  };

  const panel = (p: number) => {
    const pl = players[p]!;
    if (phase === 'discard') {
      return (
        <>
          <p className="hint">{tr('Bỏ {0} thẻ', pl.discard)}</p>
          <Picker value={give} max={pl.res} onChange={setGive} />
          <button className="big small primary" disabled={give.reduce((a, b) => a + b, 0) !== pl.discard} onClick={() => moves.discard!(p, give)}>{tr('Bỏ {0}', show(give))}</button>
        </>
      );
    }
    const usable = pl.devs.filter((d) => d !== 'diem');
    const dev = (d: Dev) => moves.useDev!(d, want.findIndex((n) => n > 0), want.findIndex((n, i) => n > 1 || (n > 0 && i !== want.findIndex((m) => m > 0))));
    return (
      <>
        <p className="hint">
          {phase === 'setup-village' ? tr('Chạm một chấm để đặt làng') : phase === 'setup-road' ? tr('Đặt một con đường') : phase === 'robber' ? tr('Chạm một ô để dời cướp') : ''}
        </p>
        {hex !== null && (
          <div className="row">{victims(state, hex).map((v) => <button key={v} className="big small" onClick={() => moves.rob!(hex, v)}>{tr('Cướp {0}', seatName(v))}</button>)}</div>
        )}
        {phase === 'roll' && <button className="big small primary" onClick={() => moves.roll!()}>{tr('Đổ xúc xắc')}</button>}
        {phase === 'main' && (
          <div className="row">
            {(['road', 'village', 'city'] as const).map((t) => (
              <button key={t} className="chip-btn" aria-pressed={tool === t} disabled={!afford(state, p, COST[t])} onClick={() => setTool(tool === t ? null : t)}>
                {t === 'road' ? tr('Đường') : t === 'village' ? tr('Làng') : tr('Thành')}
              </button>
            ))}
            <button className="chip-btn" disabled={!state.devs.length || !afford(state, p, COST.dev)} onClick={() => moves.buyDev!()}>{tr('Mua thẻ')}</button>
            <button className="chip-btn" aria-pressed={tool === 'trade'} onClick={() => setTool(tool === 'trade' ? null : 'trade')}>{tr('Đổi')}</button>
            <button className="chip-btn" onClick={() => moves.end!()}>{tr('Hết lượt')}</button>
          </div>
        )}
        {(phase === 'main' || phase === 'roll') && !state.played && usable.length > 0 && (
          <div className="row">
            {[...new Set(usable)].filter((d) => phase === 'main' || d === 'linh').map((d) => (
              <button key={d} className="chip-btn" onClick={() => dev(d)}><Glyph n={d} /> {DEVS[d].name}</button>
            ))}
          </div>
        )}
        {phase === 'main' && usable.some((d) => d === 'mua' || d === 'docquyen') && (
          <>
            <p className="hint">{tr('Được mùa, Độc quyền: chọn loại ở đây trước')}</p>
            <Picker value={want} max={[2, 2, 2, 2, 2]} onChange={setWant} />
          </>
        )}
        {tool === 'trade' && phase === 'main' && (
          <>
            <p className="hint">{tr('Mình đưa')}</p>
            <Picker value={give} max={pl.res} onChange={setGive} />
            <p className="hint">{tr('Mình nhận')}</p>
            <Picker value={want} max={[9, 9, 9, 9, 9]} onChange={setWant} />
            <div className="row">
              <button className="chip-btn" onClick={() => moves.offer!(give, want)}>{tr('Rao cho mọi người')}</button>
              {offer && <button className="chip-btn" onClick={() => moves.cancel!()}>{tr('Huỷ rao')}</button>}
            </div>
            <div className="row">
              {give.filter(Boolean).length === 1 && want.filter(Boolean).length === 1 && (() => {
                const from = give.findIndex(Boolean);
                return <button className="chip-btn" onClick={() => moves.bank!(from, want.findIndex(Boolean))}>{tr('Ngân hàng {0} ăn 1', rate(state, p, from))}</button>;
              })()}
            </div>
          </>
        )}
      </>
    );
  };

  return (
    <Table me={seatHere}
      seats={players.map((pl, p) => ({
        at: places[p]!,
        color: PAINT[p],
        active: !over && p === who,
        content: (
          <>
            <p className="name">{tr('{0}{1} · {2} điểm{3}{4}{5}', seatName(p), isBot(p) && tr(' (máy)'), points(state, p, over), state.longest === p && ' 🛤️', state.army === p && ' 💂', winner === p && tr(' · Thắng!'))}</p>
            <p className="hint">{tr('{0} thẻ · {1} phát triển · {2} lính', pl.res.reduce((a, b) => a + b, 0), pl.devs.length + pl.fresh.length, pl.knights)}</p>
            {!over && own(p) && (
              <Peek turnKey={who} label={acting(p) ? tr('Chạm để xem bài và đi') : tr('Xem bài của tôi')}>
                <p className="hint">{show(pl.res)} {pl.devs.map((d, i) => <Glyph key={i} n={d} />)}{pl.fresh.length > 0 && <>{tr(' (mới: ')}{pl.fresh.map((d, i) => <Glyph key={i} n={d} />)})</>}</p>
                {acting(p) && panel(p)}
                {offer && p !== turn && (
                  <button className="chip-btn" disabled={!afford(state, p, offer.want)} onClick={() => moves.accept!(p)}>{tr('Đổi: đưa {0}, nhận {1}', show(offer.want), show(offer.give))}</button>
                )}
              </Peek>
            )}
            {over && p === 0 && !seatHere && <button className="big small" onClick={rematch}>{tr('Ván mới')}</button>}
          </>
        ),
      }))}>
      <GameLog lines={[log]} />
      <p className="hint">{dice.length > 0 && `🎲 ${dice.join(' + ')}`}{offer && tr(' · rao: {0} lấy {1}', show(offer.give), show(offer.want))}</p>
      <svg viewBox="-4.8 -4.4 9.6 8.8" className="island" role="img" aria-label={tr('Đảo')}>
        {HEXES.map((h, i) => (
          <g key={i} onClick={human && phase === 'robber' && i !== robber ? () => pickHex(i) : undefined}>
            <polygon points={h.corners.map((v) => `${VERTICES[v]!.x},${VERTICES[v]!.y}`).join(' ')}
              fill={state.terrain[i] === DESERT ? '#e8d8a8' : RES[state.terrain[i]!]!.color} stroke="#f8efe0" strokeWidth={0.06} />
            <text x={h.x} y={h.y - 0.45} className="hex-icon">{state.terrain[i] === DESERT ? '🏜️' : RES[state.terrain[i]!]!.icon}</text>
            {state.numbers[i]! > 0 && (
              <>
                <circle cx={h.x} cy={h.y + 0.12} r={0.34} fill="#fff6df" />
                <text x={h.x} y={h.y + 0.12} className="hex-num" fill={state.numbers[i] === 6 || state.numbers[i] === 8 ? '#c62828' : '#2a1d16'}>{state.numbers[i]}</text>
              </>
            )}
          </g>
        ))}
        <g className="glide" style={{ transform: `translate(${HEXES[robber]?.x ?? 0}px, ${(HEXES[robber]?.y ?? 0) + 0.6}px)` }} pointerEvents="none">
          {robber >= 0 && <text className="hex-icon">🦹</text>}
        </g>
        {state.ports.map((port) => {
          const [a, b] = EDGES[port.edge]!;
          const x = ((VERTICES[a]!.x + VERTICES[b]!.x) / 2) * 1.12;
          const y = ((VERTICES[a]!.y + VERTICES[b]!.y) / 2) * 1.14;
          return <text key={port.edge} x={x} y={y} className="port">{port.res < 0 ? '3:1' : `2${RES[port.res]!.icon}`}</text>;
        })}
        {EDGES.map(([a, b], e) => {
          const owner = state.roads[e];
          const open = roadMode && canRoad(state, turn, e);
          if (owner === null && !open) return null;
          const line = { x1: VERTICES[a]!.x, y1: VERTICES[a]!.y, x2: VERTICES[b]!.x, y2: VERTICES[b]!.y };
          return (
            <g key={e} onClick={open ? () => { moves.road!(e); setTool(null); } : undefined}>
              <line {...line} className={owner === null ? undefined : 'draw'} pathLength={1} stroke={owner === null || owner === undefined ? '#f5d90a' : PAINT[owner]} strokeWidth={0.13} strokeLinecap="round" opacity={owner === null ? 0.65 : 1} />
              {open && <line {...line} stroke="transparent" strokeWidth={0.34} />}
            </g>
          );
        })}
        {VERTICES.map((v, i) => {
          const owner = state.villages[i];
          if (owner !== null && owner !== undefined) {
            const up = human && phase === 'main' && tool === 'city' && owner === turn && !state.cities[i];
            return (
              <g key={i} transform={`translate(${v.x} ${v.y})`} onClick={up ? () => { moves.city!(i); setTool(null); } : undefined}>
                <path key={String(!!state.cities[i])} className="drop" d={state.cities[i] ? 'M-.3 .22V-.1L-.15 -.28L0 -.1H.3V.22Z' : 'M-.18 .18V-.06L0 -.24L.18 -.06V.18Z'}
                  fill={PAINT[owner]} stroke={up ? '#f5d90a' : '#2a1d16'} strokeWidth={up ? 0.09 : 0.04} />
              </g>
            );
          }
          if (!villageMode || !canVillage(state, turn, i, phase === 'setup-village')) return null;
          return <circle key={i} cx={v.x} cy={v.y} r={0.2} fill="#f5d90acc" onClick={() => { moves.village!(i); setTool(null); }} />;
        })}
      </svg>
    </Table>
  );
}

export function Game() {
  return (
    <Shell game={DaoHoang} rules={RULES} rooms>
      {(state, moves, rematch, isBot, me) => <Round state={state} moves={moves} rematch={rematch} isBot={isBot} me={me} />}
    </Shell>
  );
}
