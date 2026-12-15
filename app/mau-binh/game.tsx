'use client';

import { tr } from '../../lib/i18n';
import { who } from '../../lib/names';
import { useEffect, useState } from 'react';
import { best, bot } from '../../lib/mau-binh/bot';
import { MauBinh } from '../../lib/mau-binh/game';
import { chis, valid, type State } from '../../lib/mau-binh/rules';
import { feedback } from '../../lib/feedback';
import { evaluate, HANDS } from '../../lib/poker';
import { useBot } from '../bot';
import { Card } from '../cards';
import { Shell, type Moves } from '../shell';
import { seating, Table } from '../table';

const RULES = [
  tr('Mỗi người 13 lá, xếp thành chi 1 (5 lá), chi 2 (5 lá), chi 3 (3 lá). Chạm hai lá để đổi chỗ.'),
  tr('Chi 1 phải mạnh nhất, rồi tới chi 2, chi 3; ngược lại là binh lủng và không nộp được.'),
  tr('Thứ tự: thùng phá sảnh > tứ quý > cù lũ > thùng > sảnh > sám > thú > đôi > mậu thầu. A-2-3-4-5 là sảnh lớn nhì.'),
  tr('So từng chi với từng người, mỗi chi 1 điểm; thắng cả 3 chi thì gấp đôi.'),
  tr('Chưa tính tới trắng và điểm thưởng chi.'),
];
// Hàng của từng chi trong mảng đã xếp [chi 3, chi 2, chi 1].
const ROWS: [number, number][] = [[0, 3], [3, 8], [8, 13]];

/** Ba chi của một bài đã xếp; `onPick` thì chạm được. */
function Chis({ cards, picked, onPick }: { cards: number[]; picked?: number | null; onPick?: (card: number) => void }) {
  return (
    <div className="chis">
      {ROWS.map(([from, to]) => {
        const row = cards.slice(from, to);
        return (
          <div key={from} className="chi">
            <div className="fan">{row.map((c) => <Card key={c} card={c} selected={picked === c} onClick={onPick && (() => onPick(c))} />)}</div>
            <small>{HANDS[evaluate(row)[0]!]}</small>
          </div>
        );
      })}
    </div>
  );
}

function Round({ state, moves, isBot, seat }: { state: State; moves: Moves; isBot: (seat: number) => boolean; seat: number | null }) {
  const { hands, done, points, scores, over } = state;
  const [held, setHeld] = useState<number | null>(seat); // trong phòng thì cầm sẵn bài của mình
  const [drafts, setDrafts] = useState<Record<number, number[]>>({});
  const [picked, setPicked] = useState<number | null>(null);
  const places = seating(hands.length, seat);
  const next = bot(state, isBot);
  useBot(next !== null, () => moves[next![0]]!(...next!.slice(1)), state);
  useEffect(() => {
    if (over) feedback('win');
  }, [over]);

  const hold = (p: number | null) => { setHeld(p); setPicked(null); };
  const draft = (p: number) => drafts[p] ?? hands[p]!;
  const pick = (p: number, card: number) => {
    if (picked === null || picked === card) return setPicked(picked === card ? null : card);
    const cards = draft(p).map((c) => (c === picked ? card : c === card ? picked : c));
    setDrafts({ ...drafts, [p]: cards });
    setPicked(null);
    feedback('step');
  };

  return (
    <Table me={seat}
      seats={hands.map((hand, p) => ({
        at: places[p]!,
        active: !over && !done[p],
        content: (
          <>
            <p className="name">{tr('{0}{1} · {2} điểm{3}', who(p), isBot(p) && tr(' (máy)'), scores[p], over ? ` (${points[p]! > 0 ? '+' : ''}${points[p]})` : done[p] ? tr(' · đã binh') : '')}</p>
            {!over && (done[p] || isBot(p) || (seat !== null && p !== seat)) && <div className="fan tiny">{hand.map((c) => <Card key={c} card={null} />)}</div>}
            {!over && !done[p] && !isBot(p) && (seat === null || p === seat) && held !== p && (
              <button className="link" aria-label={tr('Cầm bài lên')} onClick={() => hold(p)}>
                <span className="fan tiny">{hand.map((c) => <Card key={c} card={null} />)}</span>
                <span className="hint">{tr('Chạm để cầm bài lên xếp')}</span>
              </button>
            )}
            {over && <div className="mini"><Chis cards={done[p]!} /></div>}
            {over && p === 0 && (seat === null || seat === 0) && <button className="big small" onClick={() => moves.again!()}>{tr('Chia bài')}</button>}
          </>
        ),
      }))}>
      {/* Bảng xếp nằm giữa bàn, xoay về phía người đang cầm. */}
      {held !== null && !over && !done[held] ? (
        <div className="arrange" style={{ rotate: places[held]!.startsWith('t') ? '180deg' : '0deg' }}>
          <p className="hint">{tr('{0} · trên xuống: chi 3, chi 2, chi 1', who(held))}</p>
          <Chis cards={draft(held)} picked={picked} onPick={(c) => pick(held, c)} />
          {!valid(draft(held)) && <p className="status">{tr('Binh lủng')}</p>}
          <div className="row">
            <button className="big small" onClick={() => setDrafts({ ...drafts, [held]: best(hands[held]!) })}>{tr('Xếp giúp')}</button>
            <button className="big small" onClick={() => hold(null)}>{tr('Úp bài')}</button>
            <button className="big small primary" disabled={!valid(draft(held))}
              onClick={() => { moves.arrange!(held, draft(held)); hold(null); }}>{tr('Xong')}</button>
          </div>
        </div>
      ) : (
        <p className="hint">{over ? tr('Lật bài so chi') : tr('Ai cũng cầm bài lên xếp rồi bấm Xong')}</p>
      )}
    </Table>
  );
}

export function Game() {
  return (
    <Shell game={MauBinh} rules={RULES} rooms>
      {/* key theo bộ bài: chia ván mới thì bỏ bài đang xếp. */}
      {(state, moves, _, isBot, seat) => <Round key={(seat === null ? state.hands.flat() : state.hands[seat]!).join()} state={state} moves={moves} isBot={isBot} seat={seat} />}
    </Shell>
  );
}
