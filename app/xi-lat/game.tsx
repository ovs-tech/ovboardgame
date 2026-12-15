'use client';

import { tr } from '../../lib/i18n';
import { who } from '../../lib/names';
import { useEffect, useState } from 'react';
import { bot } from '../../lib/xi-lat/bot';
import { XiLat } from '../../lib/xi-lat/game';
import { compare, minimum, points, rank, type State } from '../../lib/xi-lat/rules';
import { feedback } from '../../lib/feedback';
import { useBot } from '../bot';
import { Card, Squeeze } from '../cards';
import { Shell, type Moves } from '../shell';
import { seating, Table } from '../table';

const RULES = [
  tr('Bài của ai nằm trước mặt người đó: kéo lưng bài để nặn xem, buông tay là úp lại.'),
  tr('Một nhà cái, đổi người sau mỗi ván. Không đặt tiền: thắng nhà cái +1 điểm, thua −1.'),
  tr('J, Q, K tính 10. Xì: 2 lá tính 10 hoặc 11; 3 lá tính 1, 10 hoặc 11; từ 4 lá tính 1.'),
  tr('Con phải đủ 16 mới được dằn, cái đủ 15. Trên 21 là quắc.'),
  tr('Thứ tự: xì bàng (2 xì) > xì dách (xì + 10) > ngũ linh (5 lá không quắc) > điểm thường.'),
  tr('Cùng quắc thì hoà.'),
];
const label = (hand: number[]) => [tr('Quắc'), tr('{0} điểm', points(hand)), tr('Ngũ linh'), tr('Xì dách'), tr('Xì bàng')][rank(hand)[0]]!;

function Round({ state, moves, isBot, seat }: { state: State; moves: Moves; isBot: (seat: number) => boolean; seat: number | null }) {
  const { turn, hands, over, dealer, scores } = state;
  const [short, setShort] = useState<number | null>(null); // người vừa dằn khi chưa đủ tuổi
  const places = seating(hands.length, seat);
  const next = (dealer + 1) % hands.length;
  const dealAt = isBot(next) ? 0 : next; // máy làm cái thì Người 1 chia hộ
  useBot(!over && isBot(turn), () => moves[bot(state)[0]]!(), state);
  useEffect(() => {
    if (over) feedback('win');
  }, [over]);

  return (
    <Table me={seat}
      seats={hands.map((hand, p) => {
        const mine = !over && p === turn;
        const machine = isBot(p);
        const away = machine || (seat !== null && p !== seat); // bài không được nặn ở máy này
        return {
          at: places[p]!,
          active: mine,
          content: (
            <>
              <p className="name">{tr('{0}{1}{2} · {3} điểm{4}', who(p), machine && tr(' (máy)'), p === dealer && tr(' (cái)'), scores[p], over && ` · ${label(hand)}${p === dealer ? '' : [', thua', tr(', hoà'), tr(', thắng')][compare(hand, hands[dealer]!) + 1]}`)}</p>
              <div className="fan wrap">
                {hand.map((c) => (over ? <Card key={c} card={c} /> : away ? <Card key={c} card={null} /> : <Squeeze key={c} card={c} />))}
              </div>
              {mine && !away && (
                <div className="row">
                  <button className="big small" onClick={() => { setShort(null); moves.hit!(); }}>{tr('Rút')}</button>
                  <button className="big small primary"
                    onClick={() => (points(hand) < minimum(state) ? setShort(p) : moves.stand!())}>{tr('Dằn')}</button>
                </div>
              )}
              {mine && short === p && <p className="hint">{tr('Chưa đủ {0}, phải rút', minimum(state))}</p>}
              {over && (seat === null ? p === dealAt : seat === 0 && p === 0) && <button className="big small" onClick={() => moves.again!()}>{tr('Chia bài')}</button>}
            </>
          ),
        };
      })}>
      <span className="deck" aria-label={tr('Nọc còn {0} lá', state.deck.length)}>
        <Card card={null} />
      </span>
      {!over && <p className="hint">{tr('Nọc còn {0} lá', state.deck.length)}</p>}
    </Table>
  );
}

export function Game() {
  return (
    <Shell game={XiLat} rules={RULES} rooms>
      {(state, moves, _, isBot, seat) => <Round key={`${state.dealer}-${state.scores.join()}`} state={state} moves={moves} isBot={isBot} seat={seat} />}
    </Shell>
  );
}
