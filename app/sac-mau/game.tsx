'use client';

import { who } from '../../lib/names';
import { useEffect, useRef, useState } from 'react';
import { feedback } from '../../lib/feedback';
import { bot } from '../../lib/sac-mau/bot';
import { SacMau } from '../../lib/sac-mau/game';
import { COLOR_NAMES, COLORS, colorOf, DRAW2, playable, REVERSE, SKIP, valueOf, WILD, WILD4, type State } from '../../lib/sac-mau/rules';
import { useBot } from '../bot';
import { Face, Peek } from '../peek';
import { Heap } from '../pile';
import { Shell, type Moves } from '../shell';
import { spots, Table } from '../table';

const RULES = [
  'Mỗi người 7 lá. Đánh lá cùng màu hoặc cùng số, cùng hình với lá trên cùng. Hết bài trước thì thắng.',
  '⊘ người sau mất lượt. ⇄ đổi chiều (2 người thì như mất lượt). +2: người sau rút 2 và mất lượt.',
  'Lá đổi màu đánh lúc nào cũng được. Đổi màu +4 chỉ được đánh khi không còn lá nào đúng màu.',
  'Không đánh được thì rút 1 lá; lá đó đánh được thì đánh luôn hoặc giữ lại.',
  'Trước khi đánh còn 1 lá phải bấm "Còn một lá!". Quên mà bị bắt trước khi người sau đi thì rút 2.',
];
const label = (c: number) => {
  const v = valueOf(c);
  return v === SKIP ? '⊘' : v === REVERSE ? '⇄' : v === DRAW2 ? '+2' : v === WILD ? '🌈' : v === WILD4 ? '+4' : String(v);
};
const paint = (c: number) => COLORS[colorOf(c) ?? -1] ?? '#d9d2e9';

function Round({ state, moves, rematch, isBot, me: seatHere }: { state: State; moves: Moves; rematch: () => void; isBot: (seat: number) => boolean; me: number | null }) {
  /** Chỗ ngồi này do người đang nhìn máy điều khiển. */
  const own = (p: number) => (seatHere === null ? !isBot(p) : p === seatHere);
  const { hands, pile, turn, over, winner, color, drawn, called, exposed } = state;
  const [wild, setWild] = useState<number | null>(null);
  const places = spots(hands.length);
  const top = pile[pile.length - 1]!;
  const mover = useRef(turn); // người đi trước đó: lá mới bay ra từ chỗ họ
  useEffect(() => { mover.current = turn; }, [turn]);
  useEffect(() => setWild(null), [turn]);
  useEffect(() => { if (pile.length > 1) feedback(over ? 'win' : 'step'); }, [pile.length, over]);
  useBot(!over && isBot(turn), () => {
    const [move, ...args] = bot(state);
    moves[move]!(...args);
  }, state);

  return (
    <Table me={seatHere}
      seats={hands.map((hand, p) => ({
        at: places[p]!,
        active: !over && p === turn,
        content: (
          <>
            <p className="name">{who(p)}{isBot(p) && ' (máy)'} · {hand.length} lá{called[p] && ' · đã hô'}{winner === p && ' · Thắng!'}</p>
            {!over && own(p) && (seatHere !== null || p === turn) && (
              <Peek turnKey={turn}>
                {wild === null ? (
                  <div className="face-row">
                    {[...hand].sort((a, b) => a - b).map((c) => (
                      <Face key={c} icon={label(c)} color={paint(c)} picked={c === drawn}
                        onClick={p === turn && playable(state, c) ? () => (valueOf(c) >= WILD ? setWild(c) : moves.play!(c)) : undefined} />
                    ))}
                  </div>
                ) : (
                  <div className="row">
                    {COLORS.map((c, i) => <button key={c} className="big small" style={{ background: c }} onClick={() => moves.play!(wild, i)}>{COLOR_NAMES[i]}</button>)}
                  </div>
                )}
                {p === turn && (
                  <div className="row">
                    {drawn === null
                      ? <button className="big small" onClick={() => moves.draw!()}>Rút bài</button>
                      : <button className="big small" onClick={() => moves.keep!()}>Giữ lại</button>}
                  </div>
                )}
              </Peek>
            )}
            {!over && own(p) && !called[p] && hand.length <= 2 && (
              <button className="big small primary" onClick={() => moves.shout!(p)}>Còn một lá!</button>
            )}
            {!over && exposed !== null && exposed !== p && own(p) && (
              <button className="link" onClick={() => moves.catchOut!()}>Bắt lỗi {who(exposed)}</button>
            )}
            {over && p === 0 && !seatHere && <button className="big small" onClick={rematch}>Chia bài</button>}
          </>
        ),
      }))}>
      <Heap items={pile.map((c) => ({ key: `${c}`, from: pile.length > 1 ? places[mover.current] : undefined, node: <Face icon={label(c)} color={paint(c)} /> }))} />
      <p className="hint" style={{ color: COLORS[color] }}>Màu đang đi: {COLOR_NAMES[color]} {state.dir > 0 ? '↻' : '↺'}</p>
    </Table>
  );
}

export function Game() {
  return (
    <Shell game={SacMau} players={[2, 3, 4, 5, 6]} rules={RULES} rooms>
      {(state, moves, rematch, isBot, me) => <Round state={state} moves={moves} rematch={rematch} isBot={isBot} me={me} />}
    </Shell>
  );
}
