'use client';

import { Glyph } from '../card-art';
import { who } from '../../lib/names';
import { useEffect } from 'react';
import { feedback } from '../../lib/feedback';
import { bot } from '../../lib/mam-com/bot';
import { MamCom } from '../../lib/mam-com/game';
import { DISHES, ROUNDS, trayScore, type State } from '../../lib/mam-com/rules';
import { useBot } from '../bot';
import { CardDocs, type CardDoc } from '../card-info';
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

const NOTES = [
  'Đủ Cơm, Canh, Món mặn, Rau là một mâm 10 điểm. Lẻ Cơm và Món mặn ghép cặp được 3. Cơm lẻ một mình không có điểm.',
  'Một trong bốn món của mâm đủ. Lẻ thì được 1 điểm.',
  'Một trong bốn món của mâm đủ. Ghép cặp với Cơm lẻ được 3 điểm, lẻ một mình được 1.',
  'Một trong bốn món của mâm đủ. Lẻ thì được 1 điểm.',
  'Thêm 2 điểm cho mỗi mâm đủ hoặc mỗi cặp Cơm với Món mặn. Không có mâm, cặp nào thì không tính.',
  'Không tính điểm trong bữa, để dành tới cuối ván: ai nhiều nhất +6, ít nhất −6 (từ 3 người).',
];
const ART = ['com', 'canh', 'man', 'rau', 'mam', 'che'] as const;
const DOCS: CardDoc[] = DISHES.map((d, i) => ({ icon: <Glyph n={ART[i]!} />, name: d.name, color: d.color, tag: `${d.n} lá`, note: NOTES[i]! }));

function Round({ state, moves, rematch, isBot, me: seatHere }: { state: State; moves: Moves; rematch: () => void; isBot: (seat: number) => boolean; me: number | null }) {
  /** Chỗ ngồi này do người đang nhìn máy điều khiển. */
  const own = (p: number) => (seatHere === null ? !isBot(p) : p === seatHere);
  const { hands, trays, turn, round, scores, sweets, over, winners, log, picks } = state;
  const places = spots(scores.length);
  useEffect(() => { feedback(over ? 'win' : 'step'); }, [trays.flat().length, over]);
  useBot(!over && isBot(turn), () => {
    const [move, ...args] = bot(state);
    moves[move]!(...args);
  }, state);

  return (
    <Table me={seatHere}
      seats={scores.map((score, p) => ({
        at: places[p]!,
        active: !over && p === turn,
        content: (
          <>
            <p className="name">{who(p)}{isBot(p) && ' (máy)'} · {score} điểm{winners.includes(p) && ' · Thắng!'}</p>
            <p className="hint">{trays[p]!.map((d, i) => <Glyph key={i} n={ART[d]!} />)} = {trayScore(trays[p]!)} · chè để dành {sweets[p]}{picks[p] !== null && ' · đã chọn'}</p>
            {!over && own(p) && (seatHere !== null || p === turn) && (
              <Peek turnKey={`${turn}-${hands[p]!.length}`} label="Chạm để gắp món">
                <div className="face-row">
                  {hands[p]!.map((d, i) => <Face key={i} icon={<Glyph n={ART[d]!} />} title={DISHES[d]!.name} color={DISHES[d]!.color} info={DOCS[d]} onClick={p === turn ? () => moves.pick!(d) : undefined} />)}
                </div>
              </Peek>
            )}
            {over && p === 0 && !seatHere && <button className="big small" onClick={rematch}>Bữa mới</button>}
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
    <CardDocs.Provider value={DOCS}>
      <Shell game={MamCom} players={[2, 3, 4, 5]} rules={RULES} rooms>
        {(state, moves, rematch, isBot, me) => <Round state={state} moves={moves} rematch={rematch} isBot={isBot} me={me} />}
      </Shell>
    </CardDocs.Provider>
  );
}
