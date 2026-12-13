'use client';

import { useEffect } from 'react';
import { feedback } from '../../lib/feedback';
import { bot } from '../../lib/mam-com/bot';
import { MamCom } from '../../lib/mam-com/game';
import { DISHES, ROUNDS, trayScore, type State } from '../../lib/mam-com/rules';
import { useBot } from '../bot';
import { GameLog } from '../log';
import { Face, Peek } from '../peek';
import { Shell, type Moves } from '../shell';
import { spots, Table } from '../table';

const RULES = [
  'Ba bữa. Mỗi lượt ai cũng chọn kín một món bày lên mâm mình, rồi chuyền phần còn lại cho người kế.',
  'Mâm đủ Cơm, Canh, Món mặn, Rau được 10 điểm. Cặp Cơm với Món mặn còn lẻ được 3. Canh, mặn, rau lẻ được 1.',
  'Nước mắm thêm 2 điểm cho mỗi mâm đủ hoặc mỗi cặp cơm mặn.',
  'Chè để dành tới cuối ván: ai nhiều nhất +6, ít nhất −6 (từ 3 người).',
];

function Round({ state, moves, rematch, isBot }: { state: State; moves: Moves; rematch: () => void; isBot: (seat: number) => boolean }) {
  const { hands, trays, turn, round, scores, sweets, over, winners, log, picks } = state;
  const places = spots(scores.length);
  useEffect(() => { feedback(over ? 'win' : 'step'); }, [trays.flat().length, over]);
  useBot(!over && isBot(turn), () => {
    const [move, ...args] = bot(state);
    moves[move]!(...args);
  }, state);

  return (
    <Table
      seats={scores.map((score, p) => ({
        at: places[p]!,
        active: !over && p === turn,
        content: (
          <>
            <p className="name">Người {p + 1}{isBot(p) && ' (máy)'} · {score} điểm{winners.includes(p) && ' · Thắng!'}</p>
            <p className="hint">{trays[p]!.map((d) => DISHES[d]!.icon).join('')} = {trayScore(trays[p]!)} · chè để dành {sweets[p]}{picks[p] !== null && ' · đã chọn'}</p>
            {!over && !isBot(p) && p === turn && (
              <Peek turnKey={`${turn}-${hands[p]!.length}`} label="Chạm để gắp món">
                <div className="face-row">
                  {hands[p]!.map((d, i) => <Face key={i} icon={DISHES[d]!.icon} title={DISHES[d]!.name} color={DISHES[d]!.color} onClick={() => moves.pick!(d)} />)}
                </div>
              </Peek>
            )}
            {over && p === 0 && <button className="big small" onClick={rematch}>Bữa mới</button>}
          </>
        ),
      }))}>
      <p className="status">Bữa {round}/{ROUNDS}</p>
      <GameLog lines={[log]} />
    </Table>
  );
}

export function Game() {
  return (
    <Shell game={MamCom} players={[2, 3, 4, 5]} rules={RULES}>
      {(state, moves, rematch, isBot) => <Round state={state} moves={moves} rematch={rematch} isBot={isBot} />}
    </Shell>
  );
}
