'use client';

import { tr } from '../../lib/i18n';
import { who } from '../../lib/names';
import { useEffect, useState } from 'react';
import { feedback } from '../../lib/feedback';
import { bot } from '../../lib/mat-tham/bot';
import { MatTham } from '../../lib/mat-tham/game';
import { isWhite, numberOf, type State } from '../../lib/mat-tham/rules';
import { useBot } from '../bot';
import { GameLog } from '../log';
import { Peek } from '../peek';
import { Shell, type Moves } from '../shell';
import { spots, Table } from '../table';

const RULES = [
  tr('24 thẻ: số 0–11, hai màu đen trắng. Mỗi người giữ một hàng thẻ kín xếp tăng dần từ trái sang, cùng số thì đen trước.'),
  tr('Đầu lượt rút một thẻ, rồi chỉ một thẻ kín của người khác và đoán số. Màu thì ai cũng thấy.'),
  tr('Đoán trúng: thẻ đó bị lật, được đoán tiếp hoặc thôi (thẻ vừa rút cắm vào hàng, vẫn kín).'),
  tr('Đoán trật: thẻ vừa rút cắm vào hàng và bị lật. Ai bị lật hết thì thua.'),
];

function Round({ state, moves, rematch, isBot, me: seatHere }: { state: State; moves: Moves; rematch: () => void; isBot: (seat: number) => boolean; me: number | null }) {
  /** Chỗ ngồi này do người đang nhìn máy điều khiển. */
  const own = (p: number) => (seatHere === null ? !isBot(p) : p === seatHere);
  const { hands, turn, drawn, hit, log, over, winner, deck } = state;
  const [aim, setAim] = useState<[number, number] | null>(null);
  const places = spots(hands.length);
  useEffect(() => { setAim(null); if (log) feedback(over ? 'win' : 'step'); }, [turn, log, over]);
  useBot(!over && isBot(turn), () => {
    const [move, ...args] = bot(state);
    moves[move]!(...args);
  }, state);
  const human = !over && !isBot(turn) && own(turn);
  const face = (card: number, text: string) => <i className={isWhite(card) ? 'spy white' : 'spy'}>{text}</i>;

  return (
    <Table me={seatHere}
      seats={hands.map((hand, p) => ({
        at: places[p]!,
        active: !over && p === turn,
        content: (
          <>
            <p className="name">{who(p)}{isBot(p) && tr(' (máy)')}{winner === p && tr(' · Thắng!')}</p>
            <div className="row spies">
              {hand.map((t, i) => (
                <button key={t.card} disabled={!human || p === turn || t.shown} aria-pressed={aim?.[0] === p && aim[1] === i} onClick={() => setAim([p, i])}>
                  {face(t.card, t.shown || over ? String(numberOf(t.card)) : '?')}
                </button>
              ))}
            </div>
            {!over && own(p) && (
              <Peek turnKey={turn} label={tr('Xem hàng của tôi')}>
                <div className="row spies">{hand.map((t) => <span key={t.card}>{face(t.card, String(numberOf(t.card)))}</span>)}</div>
                {p === turn && drawn !== null && <p className="hint">{tr('Vừa rút: {0}', face(drawn, String(numberOf(drawn))))}</p>}
              </Peek>
            )}
            {over && p === 0 && !seatHere && <button className="big small" onClick={rematch}>{tr('Ván mới')}</button>}
          </>
        ),
      }))}>
      <GameLog lines={[log]} />
      <p className="hint">{tr('Chạm một thẻ kín của người khác để đoán · nọc {0}', deck.length)}</p>
      {human && aim && (
        <div className="face-row">
          {Array.from({ length: 12 }, (_, n) => (
            <button key={n} className="chip-btn" onClick={() => { moves.guess!(aim[0], aim[1], n); setAim(null); }}>{n}</button>
          ))}
        </div>
      )}
      {human && hit && <button className="big small" onClick={() => moves.stop!()}>{tr('Thôi, hết lượt')}</button>}
    </Table>
  );
}

export function Game() {
  return (
    <Shell game={MatTham} rules={RULES} rooms>
      {(state, moves, rematch, isBot, me) => <Round state={state} moves={moves} rematch={rematch} isBot={isBot} me={me} />}
    </Shell>
  );
}
