'use client';

import { tr } from '../../lib/i18n';
import { who } from '../../lib/names';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { feedback } from '../../lib/feedback';
import { bot } from '../../lib/rut-go/bot';
import { RutGo } from '../../lib/rut-go/game';
import { canPull, type State } from '../../lib/rut-go/rules';
import { useBot } from '../bot';
import { Shell, type Moves } from '../shell';
import { spots, Table } from '../table';

const RULES = [
  tr('Tháp 18 tầng, mỗi tầng 3 thanh. Tới lượt, rút một thanh dưới tầng đầy cao nhất, nó tự được đặt lên nóc.'),
  tr('Giữ thanh gỗ và kéo ngang thật từ từ. Giật mạnh tay thì tháp lung lay nhiều.'),
  tr('Một tầng chỉ còn một thanh bên, hoặc tháp lung lay quá mức, là đổ. Ai làm đổ thì thua.'),
];
const PULL = 1.2; // kéo xa chừng này (đơn vị thanh) là rút ra

function Round({ state, moves, rematch, isBot, me }: { state: State; moves: Moves; rematch: () => void; isBot: (seat: number) => boolean; me: number | null }) {
  const { layers, turn, wobble, over, loser, players } = state;
  const [held, setHeld] = useState<{ y: number; x: number; dx: number } | null>(null);
  const grip = useRef<{ from: number; at: number; time: number; speed: number } | null>(null);
  const places = spots(players);
  const human = !over && !isBot(turn) && (me === null || me === turn);

  useEffect(() => { if (state.moves) feedback(over ? 'win' : 'step'); }, [state.moves, over]);
  useBot(!over && isBot(turn), () => {
    const [move, ...args] = bot(state);
    moves[move]!(...args);
  }, state);

  const unit = (e: PointerEvent<SVGElement>) => {
    const svg = e.currentTarget.closest('svg')!;
    return new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse()).x;
  };
  const down = (y: number, x: number) => (e: PointerEvent<SVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    grip.current = { from: unit(e), at: unit(e), time: e.timeStamp, speed: 0 };
    setHeld({ y, x, dx: 0 });
  };
  const move = (e: PointerEvent<SVGElement>) => {
    const g = grip.current;
    if (!g || !held) return;
    const at = unit(e);
    g.speed = Math.max(g.speed, Math.abs(at - g.at) / Math.max(16, e.timeStamp - g.time));
    g.at = at;
    g.time = e.timeStamp;
    const dx = at - g.from;
    if (Math.abs(dx) < PULL) return setHeld({ ...held, dx });
    grip.current = null;
    setHeld(null);
    // Tốc độ 0.012 đơn vị/ms trở lên coi như giật.
    moves.pull!(held.y, held.x, Math.min(1, g.speed / 0.012));
  };
  const release = () => { grip.current = null; setHeld(null); };

  const n = layers.length;
  return (
    <Table me={me}
      seats={Array.from({ length: players }, (_, p) => ({
        at: places[p]!,
        active: !over && turn === p,
        content: (
          <>
            <p className="name">{who(p)}{isBot(p) && tr(' (máy)')}</p>
            <p className="hint">{loser === p ? tr('Làm đổ tháp!') : over ? tr('Thắng') : turn === p ? (me === null || me === p ? tr('Kéo một thanh ra') : tr('Đang rút…')) : ''}</p>
            {over && p === 0 && !me && <button className="big small" onClick={rematch}>{tr('Xếp lại')}</button>}
          </>
        ),
      }))}>
      <meter min={0} max={100} low={40} high={65} value={wobble} aria-label={tr('Độ lung lay')} />
      <svg viewBox={`-2.5 -0.5 8 ${n * 0.5 + 1}`} className={`tower${wobble > 50 ? ' shaky' : ''}${over ? ' fallen' : ''}`} role="img" aria-label={tr('Tháp gỗ')}>
        {layers.map((layer, y) => layer.map((there, x) => there && (
          <rect key={`${y}-${x}`} x={x + (held?.y === y && held.x === x ? held.dx : 0)} y={(n - 1 - y) * 0.5} width={0.96} height={0.46} rx={0.06}
            fill={canPull(state, y, x) ? (y % 2 ? '#d9a862' : '#c48f4a') : '#8f6b4a'}
            {...(human && canPull(state, y, x)
              ? { onPointerDown: down(y, x), onPointerMove: move, onPointerUp: release, onPointerCancel: release, style: { cursor: 'grab' } }
              : {})} />
        )))}
      </svg>
    </Table>
  );
}

export function Game() {
  return (
    <Shell game={RutGo} rules={RULES} rooms>
      {(state, moves, rematch, isBot, me) => <Round state={state} moves={moves} rematch={rematch} isBot={isBot} me={me} />}
    </Shell>
  );
}
