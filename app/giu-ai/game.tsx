'use client';

import { tr } from '../../lib/i18n';
import { Glyph } from '../card-art';
import { who } from '../../lib/names';
import { useEffect, useState } from 'react';
import { feedback } from '../../lib/feedback';
import { brain } from '../../lib/giu-ai/bot';
import { GiuAi } from '../../lib/giu-ai/game';
import { ARMS, armOf, open, power, type State } from '../../lib/giu-ai/rules';
import { useBrain } from '../bot';
import { Face, Peek } from '../peek';
import { Shell, type Moves } from '../shell';
import { Table } from '../table';

const RULES = [
  tr('Hai người giành 7 cửa ải. Mỗi lượt đặt 1 lá vào phía mình ở một ải (tối đa 3 lá), rồi rút 1 lá.'),
  tr('Thế trận từ mạnh tới yếu: cùng màu liên tiếp; ba lá cùng số; cùng màu; ba số liên tiếp; còn lại. Cùng thế thì so tổng.'),
  tr('Khi cả hai bên đủ 3 lá, bên mạnh hơn giữ ải; bằng nhau thì bên bày xong trước giữ.'),
  tr('Giữ được 3 ải liền nhau hoặc 4 ải bất kỳ là thắng.'),
];
// Sáu màu, sáu binh chủng.
const ARM_ART = ['kiem', 'cung', 'giao', 'khien', 'co', 'tuong'] as const;
const card = (c: number, onClick?: () => void, picked?: boolean) => (
  <Face key={c} icon={<span style={{ color: ARMS[armOf(c)] }}>{power(c)}</span>} title={<Glyph n={ARM_ART[armOf(c)]!} />} onClick={onClick} picked={picked} />
);

function Round({ state, moves, rematch, isBot, me: seatHere }: { state: State; moves: Moves; rematch: () => void; isBot: (seat: number) => boolean; me: number | null }) {
  /** Chỗ ngồi này do người đang nhìn máy điều khiển. */
  const own = (p: number) => (seatHere === null ? !isBot(p) : p === seatHere);
  const { hands, sides, owner, turn, over, winner, deck } = state;
  const [picked, setPicked] = useState<number | null>(null);
  useEffect(() => { setPicked(null); feedback(over ? 'win' : 'step'); }, [turn, deck.length, over]);
  useBrain(brain, state, moves, isBot);

  const seat = (p: number) => ({
    at: p === 0 ? ('b' as const) : ('t' as const),
    active: !over && p === turn,
    content: (
      <>
        <p className="name">{tr('{0}{1} · {2} ải{3}', who(p), isBot(p) && tr(' (máy)'), owner.filter((o) => o === p).length, over && (winner === p ? tr(' · Thắng!') : winner === null ? tr(' · Hoà') : ''))}</p>
        {!over && own(p) && (seatHere !== null || p === turn) && (
          <Peek turnKey={turn}>
            <div className="face-row">{hands[p]!.map((c) => card(c, p === turn ? () => setPicked(c) : undefined, picked === c))}</div>
            {p === turn && <p className="hint">{picked === null ? tr('Chọn một lá') : tr('Chạm một cửa ải')}</p>}
          </Peek>
        )}
        {over && p === 0 && !seatHere && <button className="big small" onClick={rematch}>{tr('Ván mới')}</button>}
      </>
    ),
  });
  const low = seatHere ?? 0; // bên nằm phía dưới bàn
  const stack = (list: number[]) => (
    <span className="ai-side">{list.map((c) => <i key={c} style={{ background: ARMS[armOf(c)] }}>{power(c)}</i>)}</span>
  );

  return (
    <Table me={seatHere} seats={[seat(0), seat(1)]}>
      <div className="ai-row">
        {sides.map((pair, at) => (
          <button key={at} className="ai" disabled={picked === null || !open(state, at)} onClick={() => moves.play!(picked, at)}>
            {stack(pair[1 - low]!)}
            <b key={String(owner[at])} className={owner[at] === null ? undefined : 'pop'}>{owner[at] === null ? '🏯' : owner[at] === low ? '⬇️' : '⬆️'}</b>
            {stack(pair[low]!)}
          </button>
        ))}
      </div>
      <p className="hint">{tr('Nọc còn {0}', deck.length)}</p>
    </Table>
  );
}

export function Game() {
  return (
    <Shell game={GiuAi} players={[2]} rules={RULES} rooms>
      {(state, moves, rematch, isBot, me) => <Round state={state} moves={moves} rematch={rematch} isBot={isBot} me={me} />}
    </Shell>
  );
}
