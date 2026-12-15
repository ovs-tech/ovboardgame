'use client';

import { tr } from '../../lib/i18n';
import { who } from '../../lib/names';
import { useEffect, useState } from 'react';
import { bot } from '../../lib/phom/bot';
import { Phom } from '../../lib/phom/game';
import { canDiscard, edible, split, type State } from '../../lib/phom/rules';
import { feedback } from '../../lib/feedback';
import { useBot } from '../bot';
import { Card } from '../cards';
import { Hand, widen } from '../hand';
import { Shell, type Moves } from '../shell';
import { seating, Table } from '../table';

const RULES = [
  tr('Người đi trước 10 lá, người khác 9 lá. Phỏm: 3–4 lá cùng số, hoặc từ 3 lá liền nhau cùng chất (A nhỏ nhất).'),
  tr('Tới lượt: ăn cây người trước vừa đánh (nếu ghép được phỏm) hoặc bốc nọc, rồi đánh một lá.'),
  tr('Cây đã ăn phải ở trong phỏm, không được đánh đi.'),
  tr('Mỗi người đánh đủ 4 lá thì hạ bài. Điểm rác: A = 1, J = 11, Q = 12, K = 13. Ít nhất thắng, bằng nhau thì người đi trước thắng.'),
  tr('Thua mất 1 điểm, móm (không có phỏm) mất 2. Ù (còn tối đa 1 lá rác) thắng ngay, mỗi người mất 2.'),
  tr('Chưa tính gửi bài, ăn chốt và đền.'),
];
const name = (seat: number) => `${who(seat)}`;

function Round({ state, moves, isBot, seat }: { state: State; moves: Moves; isBot: (seat: number) => boolean; seat: number | null }) {
  const { turn, hands, discards, eaten, scores, over, result, phase, deck, last } = state;
  const [held, setHeld] = useState<number | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const places = seating(hands.length, seat);
  const dealAt = result && !isBot(result.winner) ? result.winner : 0;
  // Máy người khác không thấy bài người đang đi nên không tính được cây ăn.
  const food = seat === null || seat === turn ? edible(state) : null;

  useEffect(() => {
    setPicked(null);
    setHeld((s) => (s === turn ? s : null));
  }, [turn]);
  useEffect(() => {
    if (discards.some((d) => d.length) || over) feedback(over ? 'win' : 'step');
  }, [discards.flat().length, over]);
  useBot(!over && isBot(turn), () => {
    const [move, ...args] = bot(state);
    moves[move]!(...args);
  }, state);

  const ready = picked !== null && canDiscard(state, picked);
  const throwPicked = () => { if (ready) moves.discard!(picked); };
  const pile = (cards: number[], marked: number[] = []) => (
    <div className="fan tiny">{cards.map((c) => <Card key={c} card={c} selected={marked.includes(c)} />)}</div>
  );

  return (
    <Table me={seat}
      seats={hands.map((hand, p) => {
        const mine = !over && p === turn;
        const own = p === seat && !over;
        const final = over ? split(hand, eaten[p])! : null;
        return {
          at: over ? places[p]! : widen(places, p, turn),
          active: mine,
          content: (
            <>
              <p className="name">{tr('{0}{1} · {2} điểm{3}', name(p), isBot(p) && tr(' (máy)'), scores[p], final && ` · ${p === result!.winner ? (result!.u ? tr('Ù') : tr('Thắng')) : final.melds.length ? tr('{0} rác', final.points) : tr('Móm')}`)}</p>
              {final ? (
                <div className="melds">
                  {final.melds.map((m) => <div key={m.join()}>{pile(m)}</div>)}
                  <div className="loose">{pile(final.loose)}</div>
                </div>
              ) : (
                <>
                  {/* Cây đã ăn lộ cho cả bàn, bài rác đã đánh xếp trước mặt. */}
                  {eaten[p]!.length > 0 && <div className="row"><span className="hint">{tr('Đã ăn')}</span>{pile(eaten[p]!)}</div>}
                  {discards[p]!.length > 0 && pile(discards[p]!, p === last && food !== null ? [food] : [])}
                  {!own && (seat !== null || !mine || isBot(p)) ? (
                    <div className="fan tiny">{hand.map((c) => <Card key={c} card={null} />)}</div>
                  ) : !own && held !== p ? (
                    <button className="link" aria-label={tr('Cầm bài lên')} onClick={() => setHeld(p)}>
                      <span className="fan tight">{hand.map((c) => <Card key={c} card={null} />)}</span>
                      <span className="hint">{tr('Chạm để cầm bài lên')}</span>
                    </button>
                  ) : (
                    <>
                      <Hand cards={hand} picked={picked === null ? [] : [picked]} onThrow={throwPicked}
                        onPick={(c) => setPicked(picked === c ? null : c)} />
                      {mine && <div className="row">
                        {phase === 'take' ? (
                          <>
                            <button className="big small" onClick={() => moves.draw!()}>{tr('Bốc')}</button>
                            <button className="big small primary" disabled={food === null} onClick={() => moves.eat!()}>{tr('Ăn')}</button>
                          </>
                        ) : (
                          <button className="big small primary" disabled={!ready} onClick={throwPicked}>{tr('Đánh')}</button>
                        )}
                        {seat === null && <button className="big small" onClick={() => setHeld(null)}>{tr('Úp bài')}</button>}
                      </div>}
                    </>
                  )}
                </>
              )}
              {over && (seat === null ? p === dealAt : seat === 0 && p === 0) && <button className="big small" onClick={() => moves.again!()}>{tr('Chia bài')}</button>}
            </>
          ),
        };
      })}>
      <span className="deck" aria-label={tr('Nọc còn {0} lá', deck.length)}><Card card={null} /></span>
      <p className="hint">{over ? tr('Hạ bài') : tr('Nọc còn {0} lá', deck.length)}</p>
    </Table>
  );
}

export function Game() {
  return (
    <Shell game={Phom} rules={RULES} rooms>
      {(state, moves, _, isBot, seat) => <Round state={state} moves={moves} isBot={isBot} seat={seat} />}
    </Shell>
  );
}
