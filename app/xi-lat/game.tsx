'use client';

import { useEffect, useState } from 'react';
import { XiLat } from '../../lib/xi-lat/game';
import { compare, minimum, points, rank, type State } from '../../lib/xi-lat/rules';
import { feedback } from '../../lib/feedback';
import { Card, Squeeze } from '../cards';
import { Shell, type Moves } from '../shell';
import { spots, Table } from '../table';

const RULES = [
  'Bài của ai nằm trước mặt người đó: kéo lưng bài để nặn xem, buông tay là úp lại.',
  'Một nhà cái, đổi người sau mỗi ván. Không đặt tiền: thắng nhà cái +1 điểm, thua −1.',
  'J, Q, K tính 10. Xì: 2 lá tính 10 hoặc 11; 3 lá tính 1, 10 hoặc 11; từ 4 lá tính 1.',
  'Con phải đủ 16 mới được dằn, cái đủ 15. Trên 21 là quắc.',
  'Thứ tự: xì bàng (2 xì) > xì dách (xì + 10) > ngũ linh (5 lá không quắc) > điểm thường.',
  'Cùng quắc thì hoà.',
];
const label = (hand: number[]) => ['Quắc', `${points(hand)} điểm`, 'Ngũ linh', 'Xì dách', 'Xì bàng'][rank(hand)[0]]!;

function Round({ state, moves }: { state: State; moves: Moves }) {
  const { turn, hands, over, dealer, scores } = state;
  const [short, setShort] = useState<number | null>(null); // người vừa dằn khi chưa đủ tuổi
  const places = spots(hands.length);
  const nextDealer = (dealer + 1) % hands.length;
  useEffect(() => {
    if (over) feedback('win');
  }, [over]);

  return (
    <Table
      seats={hands.map((hand, p) => {
        const mine = !over && p === turn;
        return {
          at: places[p]!,
          active: mine,
          content: (
            <>
              <p className="name">
                Người {p + 1}{p === dealer && ' (cái)'} · {scores[p]} điểm
                {over && ` · ${label(hand)}${p === dealer ? '' : [', thua', ', hoà', ', thắng'][compare(hand, hands[dealer]!) + 1]}`}
              </p>
              <div className="fan wrap">
                {hand.map((c) => (over ? <Card key={c} card={c} /> : <Squeeze key={c} card={c} />))}
              </div>
              {mine && (
                <div className="row">
                  <button className="big small" onClick={() => { setShort(null); moves.hit!(); }}>Rút</button>
                  <button className="big small primary"
                    onClick={() => (points(hand) < minimum(state) ? setShort(p) : moves.stand!())}>Dằn</button>
                </div>
              )}
              {mine && short === p && <p className="hint">Chưa đủ {minimum(state)}, phải rút</p>}
              {over && p === nextDealer && <button className="big small" onClick={() => moves.again!()}>Chia bài</button>}
            </>
          ),
        };
      })}>
      <span className="deck" aria-label={`Nọc còn ${state.deck.length} lá`}>
        <Card card={null} />
      </span>
      {!over && <p className="hint">Nọc còn {state.deck.length} lá</p>}
    </Table>
  );
}

export function Game() {
  return (
    <Shell game={XiLat} title="Xì lát" rules={RULES}>
      {(state, moves) => <Round key={`${state.dealer}-${state.scores.join()}`} state={state} moves={moves} />}
    </Shell>
  );
}
