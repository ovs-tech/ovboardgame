'use client';

import { tr } from '../../lib/i18n';
import { who } from '../../lib/names';
import { useState } from 'react';
import { bot } from '../../lib/bai-cao/bot';
import { BaiCao } from '../../lib/bai-cao/game';
import { winners, type State } from '../../lib/bai-cao/rules';
import { threeName } from '../../lib/three';
import { useBot } from '../bot';
import { Card, Squeeze } from '../cards';
import { Shell, type Moves } from '../shell';
import { seating, Table } from '../table';

const RULES = [
  tr('Mỗi người 3 lá. Kéo lưng bài từ từ để nặn, kéo quá nửa thì lá lật ra.'),
  tr('Cộng điểm ba lá, lấy hàng đơn vị: A = 1, 10/J/Q/K tính như 10.'),
  tr('Sáp (3 lá cùng số) > liêng (3 lá liền nhau, A-2-3 tới Q-K-A) > ba tây (J, Q, K) > số nút.'),
  tr('Sáp và liêng cùng loại thì so số; ba tây và nút bằng nhau thì hoà.'),
  tr('Cao nhất được 1 điểm, bằng nhau thì cùng được. Không đặt tiền.'),
];

function Round({ state, moves, isBot, seat }: { state: State; moves: Moves; isBot: (seat: number) => boolean; seat: number | null }) {
  const { hands, shown, scores, over } = state;
  const [opened, setOpened] = useState<number[]>([]);
  const best = over ? winners(hands) : [];
  const places = seating(hands.length, seat);
  const dealAt = best[0] !== undefined && !isBot(best[0]) ? best[0] : 0;
  const next = bot(state, isBot);
  useBot(next !== null, () => moves[next![0]]!(...next!.slice(1)), state);

  const open = (p: number, card: number) => {
    const next = [...opened, card];
    setOpened(next);
    if (hands[p]!.every((c) => next.includes(c))) moves.reveal!(p);
  };

  return (
    <Table me={seat}
      seats={hands.map((hand, p) => ({
        at: places[p]!,
        active: best.includes(p),
        content: (
          <>
            <p className="name">{tr('{0}{1}{2}{3} · {4} điểm', who(p), isBot(p) && tr(' (máy)'), shown[p] && `: ${threeName(hand)}`, best.includes(p) && tr(' · Thắng'), scores[p])}</p>
            <div className="fan">
              {hand.map((c) => (shown[p] || opened.includes(c)
                ? <Card key={c} card={c} />
                : isBot(p) || (seat !== null && p !== seat) ? <Card key={c} card={null} />
                : <Squeeze key={c} card={c} onOpen={() => open(p, c)} />))}
            </div>
            {over && (seat === null ? p === dealAt : seat === 0 && p === 0) && <button className="big small" onClick={() => moves.again!()}>{tr('Chia bài')}</button>}
          </>
        ),
      }))}>
      <p className="hint">{over ? '' : tr('Nặn đủ 3 lá của mình')}</p>
    </Table>
  );
}

export function Game() {
  return (
    <Shell game={BaiCao} players={[2, 3, 4, 5, 6]} rules={RULES} rooms>
      {/* key theo bộ bài: chia ván mới thì quên những lá đã nặn. */}
      {(state, moves, _, isBot, seat) => <Round key={(seat === null ? state.hands.flat() : state.hands[seat]!).join()} state={state} moves={moves} isBot={isBot} seat={seat} />}
    </Shell>
  );
}
