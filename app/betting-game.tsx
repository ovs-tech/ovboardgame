'use client';
// Giao diện chung cho liêng và xì tố: nặn bài úp, tố bằng điểm ảo.

import { tr } from '../lib/i18n';
import { who } from '../lib/names';
import { useEffect } from 'react';
import { MAX_RAISES, RAISES, toCall, type State } from '../lib/betting';
import type { BotMove } from '../lib/bot';
import type { TurnGame } from '../lib/turn-game';
import { feedback } from '../lib/feedback';
import { useBot } from './bot';
import { Card, Squeeze } from './cards';
import { Shell, type Moves } from './shell';
import { seating, Table } from './table';

interface Props {
  bot: (state: State) => BotMove;
  /** Lá thứ i của một người có nằm ngửa cho cả bàn không. */
  faceUp: (index: number) => boolean;
  label: (hand: number[]) => string;
}

function Round({ state, moves, isBot, seat, bot, faceUp, label }: Props & {
  state: State;
  moves: Moves;
  isBot: (seat: number) => boolean;
  seat: number | null;
}) {
  const { hands, folded, scores, pot, bets, turn, over, winners } = state;
  const places = seating(hands.length, seat);
  const dealAt = winners[0] !== undefined && !isBot(winners[0]) ? winners[0] : 0;
  const showdown = over && folded.filter((f) => !f).length > 1;
  useBot(!over && isBot(turn), () => {
    const [move, ...args] = bot(state);
    moves[move]!(...args);
  }, state);
  useEffect(() => {
    if (over) feedback('win');
    else if (pot > hands.length) feedback('step');
  }, [pot, over]);
  const owe = over ? 0 : toCall(state);

  return (
    <Table me={seat}
      seats={hands.map((hand, p) => {
        const mine = !over && p === turn;
        const away = isBot(p) || (seat !== null && p !== seat); // bài không được nặn ở máy này
        return {
          at: places[p]!,
          active: mine || winners.includes(p),
          content: (
            <>
              <p className="name">{tr('{0}{1} · {2} điểm{3}{4}{5}', who(p), isBot(p) && tr(' (máy)'), scores[p], folded[p] ? tr(' · úp') : bets[p]! > 0 && !over ? tr(' · bỏ {0}', bets[p]) : '', showdown && !folded[p] && ` · ${label(hand)}`, winners.includes(p) && tr(' · Thắng'))}</p>
              <div className={`fan wrap${folded[p] ? ' folded' : ''}`}>
                {hand.map((c, i) => ((showdown && !folded[p]) || faceUp(i)
                  ? <Card key={c} card={c} />
                  : away || folded[p] ? <Card key={c} card={null} />
                  : <Squeeze key={c} card={c} />))}
              </div>
              {mine && !away && (
                <div className="row bets">
                  <button className="big small" onClick={() => moves.fold!()}>{tr('Úp')}</button>
                  <button className="big small primary" onClick={() => moves.call!()}>{owe ? `Theo ${owe}` : tr('Xem')}</button>
                  {state.raises < MAX_RAISES && RAISES.map((n) => (
                    <button key={n} className="big small" onClick={() => moves.raise!(n)}>{tr('Tố {0}', n)}</button>
                  ))}
                </div>
              )}
              {over && (seat === null ? p === dealAt : seat === 0 && p === 0) && <button className="big small" onClick={() => moves.again!()}>{tr('Chia bài')}</button>}
            </>
          ),
        };
      })}>
      <p className="status">{tr('Gà: {0}', pot)}</p>
      {!over && <p className="hint">{tr('Tới {0}', who(turn))}</p>}
    </Table>
  );
}

export function BettingGame({ game, title, rules, ...props }: Props & { game: TurnGame<State>; title: string; rules: string[] }) {
  return (
    <Shell game={game} players={[2, 3, 4, 5, 6]} rules={rules} rooms>
      {/* key theo lá đầu: chia ván mới thì dựng lại lớp lưng bài. */}
      {(state, moves, _, isBot, seat) => (
        <Round key={seat === null ? state.hands.map((h) => h[0]).join() : state.hands[seat]![0]} state={state} moves={moves} isBot={isBot} seat={seat} {...props} />
      )}
    </Shell>
  );
}
