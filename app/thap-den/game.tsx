'use client';

import { tr } from '../../lib/i18n';
import { Glyph } from '../card-art';
import { who } from '../../lib/names';
import { useEffect } from 'react';
import { feedback } from '../../lib/feedback';
import { bot } from '../../lib/thap-den/bot';
import { ThapDen } from '../../lib/thap-den/game';
import { bidding, canBid, canPlay, NIGHTS, rankOf, suitOf, SUITS, type State } from '../../lib/thap-den/rules';
import { useBot } from '../bot';
import { Face, Peek } from '../peek';
import { flyFrom, Heap, useLaid } from '../pile';
import { Shell, type Moves } from '../shell';
import { spots, Table } from '../table';

const RULES = [
  tr('7 đêm, đêm thứ n mỗi người n lá. Lật một lá làm đèn chủ: màu đó ăn mọi màu khác.'),
  tr('Trước khi đánh, lần lượt đoán mình sẽ ăn mấy nước. Người đoán cuối không được làm tổng bằng đúng số nước.'),
  tr('Phải theo màu lá dẫn nếu còn. Lá đèn chủ lớn nhất ăn, không có thì lá lớn nhất màu dẫn ăn. 13 lớn nhất.'),
  tr('Đoán đúng: đèn sáng, được 10 điểm cộng 2 mỗi nước. Trật: trừ 2 điểm mỗi nước lệch.'),
];
const card = (c: number, onClick?: () => void) => <Face key={c} icon={rankOf(c)} title={<Glyph n="phoHoi" />} color={SUITS[suitOf(c)]!.color} onClick={onClick} />;

function Round({ state, moves, rematch, isBot, me: seatHere }: { state: State; moves: Moves; rematch: () => void; isBot: (seat: number) => boolean; me: number | null }) {
  /** Chỗ ngồi này do người đang nhìn máy điều khiển. */
  const own = (p: number) => (seatHere === null ? !isBot(p) : p === seatHere);
  const { hands, turn, trick, last, trump, bids, won, night, scores, over, winners } = state;
  const places = spots(scores.length);
  useEffect(() => { feedback(over ? 'win' : 'step'); }, [trick.length, night, over]);
  useBot(!over && isBot(turn), () => {
    const [move, ...args] = bot(state);
    moves[move]!(...args);
  }, state);
  const shown = trick.length ? trick : last;
  // Các nước trước của đêm này nằm lại thành chồng.
  const laid = useLaid(
    bidding(state) ? [] : [...last, ...trick].map((t) => ({ key: `${t.card}`, from: places[t.by], node: card(t.card) })),
    bidding(state),
  );
  const old = laid.filter((x) => !shown.some((t) => `${t.card}` === x.key));

  return (
    <Table me={seatHere}
      seats={scores.map((score, p) => ({
        at: places[p]!,
        active: !over && p === turn,
        content: (
          <>
            <p className="name">{tr('{0}{1} · {2} điểm{3}', who(p), isBot(p) && tr(' (máy)'), score, winners.includes(p) && tr(' · Thắng!'))}</p>
            <p className="hint">{tr('Đoán {0} · đã ăn {1}{2}', bids[p] ?? '?', won[p], bids[p] !== null && won[p] === bids[p] && ' 🏮')}</p>
            {!over && own(p) && (seatHere !== null || p === turn) && (
              <Peek turnKey={`${turn}-${night}`}>
                <div className="face-row">
                  {hands[p]!.map((c) => card(c, p === turn && canPlay(state, c) ? () => moves.play!(c) : undefined))}
                </div>
                {p === turn && bidding(state) && (
                  <div className="face-row">
                    {Array.from({ length: night + 1 }, (_, n) => (
                      <button key={n} className="chip-btn" disabled={!canBid(state, n)} onClick={() => moves.bid!(n)}>{tr('Ăn {0}', n)}</button>
                    ))}
                  </div>
                )}
              </Peek>
            )}
            {over && p === 0 && !seatHere && <button className="big small" onClick={rematch}>{tr('Ván mới')}</button>}
          </>
        ),
      }))}>
      <p className="status">{tr('Đêm {0}/{1} · đèn chủ ', night, NIGHTS)}<span style={{ color: SUITS[suitOf(trump)]!.color }}>{SUITS[suitOf(trump)]!.name}</span></p>
      {old.length > 0 && <Heap small items={old} />}
      <div className="trick">{shown.map((t) => <figure key={t.card} style={flyFrom(places[t.by])}>{card(t.card)}<figcaption>{who(t.by)}</figcaption></figure>)}</div>
      {!trick.length && last.length > 0 && <p className="hint">{tr('Nước vừa rồi')}</p>}
    </Table>
  );
}

export function Game() {
  return (
    <Shell game={ThapDen} players={[2, 3, 4, 5, 6]} rules={RULES} rooms>
      {(state, moves, rematch, isBot, me) => <Round state={state} moves={moves} rematch={rematch} isBot={isBot} me={me} />}
    </Shell>
  );
}
