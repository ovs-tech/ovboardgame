'use client';

import { tr } from '../../lib/i18n';
import { who } from '../../lib/names';
import { useEffect, useState } from 'react';
import { bot } from '../../lib/tien-len/bot';
import { TienLen } from '../../lib/tien-len/game';
import { play, type State } from '../../lib/tien-len/rules';
import { feedback } from '../../lib/feedback';
import { useBot } from '../bot';
import { Card } from '../cards';
import { Hand, widen } from '../hand';
import { Heap, useLaid } from '../pile';
import { Shell, type Moves } from '../shell';
import { seating, Table } from '../table';

const RULES = [
  tr('Tiến lên miền Nam, mỗi người 13 lá. Người giữ lá nhỏ nhất đi trước và phải đánh kèm lá đó.'),
  tr('Chạm bài úp để cầm lên, chạm lá để chọn, vuốt về giữa bàn (hoặc bấm Đánh) để ra bài.'),
  tr('Thứ tự: 3 nhỏ nhất, 2 (heo) lớn nhất; chất ♠ < ♣ < ♦ < ♥.'),
  tr('Bộ: rác, đôi, ba, tứ quý, sảnh từ 3 lá, đôi thông từ 3 đôi. Sảnh và đôi thông không chứa 2.'),
  tr('3 đôi thông chặt 1 heo; tứ quý chặt 1 heo, đôi heo, 3 đôi thông; 4 đôi thông chặt cả tứ quý.'),
  tr('Bỏ lượt thì nghỉ tới hết vòng. Chưa tính tới trắng và thối heo.'),
];
const name = (seat: number) => `${who(seat)}`;
function Round({ state, moves, rematch, isBot, seat }: {
  state: State;
  moves: Moves;
  rematch: () => void;
  isBot: (seat: number) => boolean;
  seat: number | null;
}) {
  const [held, setHeld] = useState<number | null>(null); // người đang cầm bài lên
  const [picked, setPicked] = useState<number[]>([]);
  const { turn, table, over, ranking, hands, passed } = state;
  const places = seating(hands.length, seat);

  useEffect(() => {
    setPicked([]);
    setHeld((s) => (s === turn ? s : null));
  }, [turn, table?.cards.join()]);
  useEffect(() => {
    if (table) feedback(over ? 'win' : 'step');
  }, [table?.cards.join(), over]);

  useBot(!over && isBot(turn), () => {
    const [move, ...args] = bot(state);
    moves[move]!(...args);
  }, state);
  // Nút chia bài nằm trước người thắng, máy thắng thì đưa cho Người 1.
  const dealAt = ranking[0] !== undefined && !isBot(ranking[0]) ? ranking[0] : 0;

  const laid = useLaid(
    table ? [{
      key: table.cards.join(),
      from: places[table.by],
      node: <div className="fan tight">{table.cards.map((c) => <Card key={c} card={c} />)}</div>,
    }] : [],
    !table && hands.every((h) => h.length === 13),
  );

  const ready = !over && play(state, picked) !== state;
  const throwPicked = () => { if (ready) moves.play!(picked); };

  return (
    <Table me={seat}
      seats={hands.map((hand, p) => {
        const mine = !over && p === turn;
        const place = ranking.indexOf(p);
        const own = p === seat && !over; // trong phòng: tay của máy này lúc nào cũng cầm trên tay
        return {
          at: over ? places[p]! : widen(places, p, turn),
          active: mine,
          content: (
            <>
              <p className="name">
                {name(p)}{isBot(p) && tr(' (máy)')} · {place >= 0 ? (place === 0 ? tr('Nhất') : tr('Hạng {0}', place + 1)) : tr('{0} lá', hand.length)}
                {passed[p] && tr(' · bỏ')}
              </p>
              {!own && (seat !== null || !mine || isBot(p)) ? (
                <div className="fan tiny">{hand.map((c) => <Card key={c} card={null} />)}</div>
              ) : !own && held !== p ? (
                <button className="link" aria-label={tr('Cầm bài lên')} onClick={() => setHeld(p)}>
                  <span className="fan tight">{hand.map((c) => <Card key={c} card={null} />)}</span>
                  <span className="hint">{tr('Chạm để cầm bài lên')}</span>
                </button>
              ) : (
                <>
                  <Hand cards={hand} picked={picked} onThrow={throwPicked}
                    onPick={(c) => setPicked((list) => (list.includes(c) ? list.filter((x) => x !== c) : [...list, c]))} />
                  {mine && (
                    <div className="row">
                      <button className="big small" disabled={!table} onClick={() => moves.pass!()}>{tr('Bỏ lượt')}</button>
                      {seat === null && <button className="big small" onClick={() => setHeld(null)}>{tr('Úp bài')}</button>}
                      <button className="big small primary" disabled={!ready} onClick={throwPicked}>{tr('Đánh')}</button>
                    </div>
                  )}
                </>
              )}
              {over && (seat === null ? p === dealAt : seat === 0 && p === 0) && <button className="big small" onClick={rematch}>{tr('Chia bài')}</button>}
            </>
          ),
        };
      })}>
      <Heap items={laid} />
      <p className="hint">{over ? tr('Hết ván') : table ? tr('{0} vừa đánh', name(table.by)) : tr('{0} mở vòng', name(turn))}</p>
    </Table>
  );
}

export function Game() {
  return (
    <Shell game={TienLen} rules={RULES} rooms>
      {(state, moves, rematch, isBot, seat) => <Round state={state} moves={moves} rematch={rematch} isBot={isBot} seat={seat} />}
    </Shell>
  );
}
