'use client';
// Giao diện chung cho liêng và xì tố: nặn bài úp, tố bằng điểm ảo.
import type { Game } from 'boardgame.io';
import { useEffect } from 'react';
import { MAX_RAISES, RAISES, toCall, type State } from '../lib/betting';
import type { BotMove } from '../lib/bot';
import { feedback } from '../lib/feedback';
import { useBot } from './bot';
import { Card, Squeeze } from './cards';
import { Shell, type Moves } from './shell';
import { spots, Table } from './table';

interface Props {
  bot: (state: State) => BotMove;
  /** Lá thứ i của một người có nằm ngửa cho cả bàn không. */
  faceUp: (index: number) => boolean;
  label: (hand: number[]) => string;
}

function Round({ state, moves, isBot, bot, faceUp, label }: Props & {
  state: State;
  moves: Moves;
  isBot: (seat: number) => boolean;
}) {
  const { hands, folded, scores, pot, bets, turn, over, winners } = state;
  const places = spots(hands.length);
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
    <Table
      seats={hands.map((hand, p) => {
        const mine = !over && p === turn;
        return {
          at: places[p]!,
          active: mine || winners.includes(p),
          content: (
            <>
              <p className="name">
                Người {p + 1}{isBot(p) && ' (máy)'} · {scores[p]} điểm
                {folded[p] ? ' · úp' : bets[p]! > 0 && !over ? ` · bỏ ${bets[p]}` : ''}
                {showdown && !folded[p] && ` · ${label(hand)}`}{winners.includes(p) && ' · Thắng'}
              </p>
              <div className={`fan wrap${folded[p] ? ' folded' : ''}`}>
                {hand.map((c, i) => ((showdown && !folded[p]) || faceUp(i)
                  ? <Card key={c} card={c} />
                  : isBot(p) || folded[p] ? <Card key={c} card={null} />
                  : <Squeeze key={c} card={c} />))}
              </div>
              {mine && !isBot(p) && (
                <div className="row bets">
                  <button className="big small" onClick={() => moves.fold!()}>Úp</button>
                  <button className="big small primary" onClick={() => moves.call!()}>{owe ? `Theo ${owe}` : 'Xem'}</button>
                  {state.raises < MAX_RAISES && RAISES.map((n) => (
                    <button key={n} className="big small" onClick={() => moves.raise!(n)}>Tố {n}</button>
                  ))}
                </div>
              )}
              {over && p === dealAt && <button className="big small" onClick={() => moves.again!()}>Chia bài</button>}
            </>
          ),
        };
      })}>
      <p className="status">Gà: {pot}</p>
      {!over && <p className="hint">Tới Người {turn + 1}</p>}
    </Table>
  );
}

export function BettingGame({ game, title, rules, ...props }: Props & { game: Game<State>; title: string; rules: string[] }) {
  return (
    <Shell game={game} title={title} players={[2, 3, 4, 5, 6]} rules={rules}>
      {/* key theo lá đầu: chia ván mới thì dựng lại lớp lưng bài. */}
      {(state, moves, _, isBot) => (
        <Round key={state.hands.map((h) => h[0]).join()} state={state} moves={moves} isBot={isBot} {...props} />
      )}
    </Shell>
  );
}
