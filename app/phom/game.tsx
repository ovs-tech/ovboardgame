'use client';

import { useEffect, useState } from 'react';
import { bot } from '../../lib/phom/bot';
import { Phom } from '../../lib/phom/game';
import { canDiscard, edible, split, type State } from '../../lib/phom/rules';
import { feedback } from '../../lib/feedback';
import { useBot } from '../bot';
import { Card } from '../cards';
import { Hand, widen } from '../hand';
import { Shell, type Moves } from '../shell';
import { spots, Table } from '../table';

const RULES = [
  'Người đi trước 10 lá, người khác 9 lá. Phỏm: 3–4 lá cùng số, hoặc từ 3 lá liền nhau cùng chất (A nhỏ nhất).',
  'Tới lượt: ăn cây người trước vừa đánh (nếu ghép được phỏm) hoặc bốc nọc, rồi đánh một lá.',
  'Cây đã ăn phải ở trong phỏm, không được đánh đi.',
  'Mỗi người đánh đủ 4 lá thì hạ bài. Điểm rác: A = 1, J = 11, Q = 12, K = 13. Ít nhất thắng, bằng nhau thì người đi trước thắng.',
  'Thua mất 1 điểm, móm (không có phỏm) mất 2. Ù (còn tối đa 1 lá rác) thắng ngay, mỗi người mất 2.',
  'Chưa tính gửi bài, ăn chốt và đền.',
];
const name = (seat: number) => `Người ${seat + 1}`;

function Round({ state, moves, isBot }: { state: State; moves: Moves; isBot: (seat: number) => boolean }) {
  const { turn, hands, discards, eaten, scores, over, result, phase, deck, last } = state;
  const [held, setHeld] = useState<number | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const places = spots(hands.length);
  const dealAt = result && !isBot(result.winner) ? result.winner : 0;
  const food = edible(state);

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
    <Table
      seats={hands.map((hand, p) => {
        const mine = !over && p === turn;
        const final = over ? split(hand, eaten[p])! : null;
        return {
          at: over ? places[p]! : widen(places, p, turn),
          active: mine,
          content: (
            <>
              <p className="name">
                {name(p)}{isBot(p) && ' (máy)'} · {scores[p]} điểm
                {final && ` · ${p === result!.winner ? (result!.u ? 'Ù' : 'Thắng') : final.melds.length ? `${final.points} rác` : 'Móm'}`}
              </p>
              {final ? (
                <div className="melds">
                  {final.melds.map((m) => <div key={m.join()}>{pile(m)}</div>)}
                  <div className="loose">{pile(final.loose)}</div>
                </div>
              ) : (
                <>
                  {/* Cây đã ăn lộ cho cả bàn, bài rác đã đánh xếp trước mặt. */}
                  {eaten[p]!.length > 0 && <div className="row"><span className="hint">Đã ăn</span>{pile(eaten[p]!)}</div>}
                  {discards[p]!.length > 0 && pile(discards[p]!, p === last && food !== null ? [food] : [])}
                  {!mine || isBot(p) ? (
                    <div className="fan tiny">{hand.map((c) => <Card key={c} card={null} />)}</div>
                  ) : held !== p ? (
                    <button className="link" aria-label="Cầm bài lên" onClick={() => setHeld(p)}>
                      <span className="fan tight">{hand.map((c) => <Card key={c} card={null} />)}</span>
                      <span className="hint">Chạm để cầm bài lên</span>
                    </button>
                  ) : (
                    <>
                      <Hand cards={hand} picked={picked === null ? [] : [picked]} onThrow={throwPicked}
                        onPick={(c) => setPicked(picked === c ? null : c)} />
                      <div className="row">
                        {phase === 'take' ? (
                          <>
                            <button className="big small" onClick={() => moves.draw!()}>Bốc</button>
                            <button className="big small primary" disabled={food === null} onClick={() => moves.eat!()}>Ăn</button>
                          </>
                        ) : (
                          <button className="big small primary" disabled={!ready} onClick={throwPicked}>Đánh</button>
                        )}
                        <button className="big small" onClick={() => setHeld(null)}>Úp bài</button>
                      </div>
                    </>
                  )}
                </>
              )}
              {over && p === dealAt && <button className="big small" onClick={() => moves.again!()}>Chia bài</button>}
            </>
          ),
        };
      })}>
      <span className="deck" aria-label={`Nọc còn ${deck.length} lá`}><Card card={null} /></span>
      <p className="hint">{over ? 'Hạ bài' : `Nọc còn ${deck.length} lá`}</p>
    </Table>
  );
}

export function Game() {
  return (
    <Shell game={Phom} title="Phỏm" rules={RULES}>
      {(state, moves, _, isBot) => <Round state={state} moves={moves} isBot={isBot} />}
    </Shell>
  );
}
