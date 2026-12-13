'use client';

import { useEffect, useState } from 'react';
import { feedback } from '../../lib/feedback';
import { bot } from '../../lib/giu-ai/bot';
import { GiuAi } from '../../lib/giu-ai/game';
import { ARMS, armOf, open, power, type State } from '../../lib/giu-ai/rules';
import { useBot } from '../bot';
import { Face, Peek } from '../peek';
import { Shell, type Moves } from '../shell';
import { Table } from '../table';

const RULES = [
  'Hai người giành 7 cửa ải. Mỗi lượt đặt 1 lá vào phía mình ở một ải (tối đa 3 lá), rồi rút 1 lá.',
  'Thế trận từ mạnh tới yếu: cùng màu liên tiếp; ba lá cùng số; cùng màu; ba số liên tiếp; còn lại. Cùng thế thì so tổng.',
  'Khi cả hai bên đủ 3 lá, bên mạnh hơn giữ ải; bằng nhau thì bên bày xong trước giữ.',
  'Giữ được 3 ải liền nhau hoặc 4 ải bất kỳ là thắng.',
];
const card = (c: number, onClick?: () => void, picked?: boolean) => (
  <Face key={c} icon={<span style={{ color: ARMS[armOf(c)] }}>{power(c)}</span>} title="⚔️" onClick={onClick} picked={picked} />
);

function Round({ state, moves, rematch, isBot }: { state: State; moves: Moves; rematch: () => void; isBot: (seat: number) => boolean }) {
  const { hands, sides, owner, turn, over, winner, deck } = state;
  const [picked, setPicked] = useState<number | null>(null);
  useEffect(() => { setPicked(null); feedback(over ? 'win' : 'step'); }, [turn, deck.length, over]);
  useBot(!over && isBot(turn), () => {
    const [move, ...args] = bot(state);
    moves[move]!(...args);
  }, state);

  const seat = (p: number) => ({
    at: p === 0 ? ('b' as const) : ('t' as const),
    active: !over && p === turn,
    content: (
      <>
        <p className="name">Người {p + 1}{isBot(p) && ' (máy)'} · {owner.filter((o) => o === p).length} ải{over && (winner === p ? ' · Thắng!' : winner === null ? ' · Hoà' : '')}</p>
        {!over && !isBot(p) && p === turn && (
          <Peek turnKey={turn}>
            <div className="face-row">{hands[p]!.map((c) => card(c, () => setPicked(c), picked === c))}</div>
            <p className="hint">{picked === null ? 'Chọn một lá' : 'Chạm một cửa ải'}</p>
          </Peek>
        )}
        {over && p === 0 && <button className="big small" onClick={rematch}>Ván mới</button>}
      </>
    ),
  });
  const stack = (list: number[]) => (
    <span className="ai-side">{list.map((c) => <i key={c} style={{ background: ARMS[armOf(c)] }}>{power(c)}</i>)}</span>
  );

  return (
    <Table seats={[seat(0), seat(1)]}>
      <div className="ai-row">
        {sides.map((pair, at) => (
          <button key={at} className="ai" disabled={picked === null || !open(state, at)} onClick={() => moves.play!(picked, at)}>
            {stack(pair[1]!)}
            <b>{owner[at] === null ? '🏯' : owner[at] === 0 ? '⬇️' : '⬆️'}</b>
            {stack(pair[0]!)}
          </button>
        ))}
      </div>
      <p className="hint">Nọc còn {deck.length}</p>
    </Table>
  );
}

export function Game() {
  return (
    <Shell game={GiuAi} players={[2]} rules={RULES}>
      {(state, moves, rematch, isBot) => <Round state={state} moves={moves} rematch={rematch} isBot={isBot} />}
    </Shell>
  );
}
