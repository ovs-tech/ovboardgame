'use client';

import { tr } from '../../lib/i18n';
import { Glyph } from '../card-art';
import { who } from '../../lib/names';
import { useEffect, useState } from 'react';
import { feedback } from '../../lib/feedback';
import { brain } from '../../lib/tho-ngoc/bot';
import { ThoNgoc } from '../../lib/tho-ngoc/game';
import { bonus, CARDS, GEMS, GOLD, NOBLES, pass, price, take, type State } from '../../lib/tho-ngoc/rules';
import { useBrain } from '../bot';
import { Face } from '../peek';
import { Shell, type Moves } from '../shell';
import { spots, Table } from '../table';

const RULES = [
  tr('Mỗi lượt chọn một việc: lấy 3 đá khác màu; lấy 2 đá cùng màu (khi còn từ 4); giữ 1 thẻ và được 1 đá vàng; hoặc mua 1 thẻ.'),
  tr('Thẻ đã mua giảm giá mãi 1 đá cùng màu. Đá vàng thay được mọi màu. Giữ tối đa 3 thẻ, 10 đá.'),
  tr('Đủ số thẻ màu thì khách quý tự ghé, thêm 3 điểm.'),
  tr('Có người đạt 15 điểm thì chơi hết vòng, điểm cao nhất thắng; bằng điểm thì ai ít thẻ hơn.'),
];
const TINT = ['#eef2f7', '#bcd7f5', '#bfe6c6', '#f5c1c1', '#c9c4cf'];
// Trắng, lam, lục, đỏ, đen, vàng.
const GEM_COLORS = ['#dfe9f5', '#35619c', '#3c7a4b', '#c8402f', '#4a3f4d', '#e8a92c'];
const gem = (c: number) => <Glyph n="gem" color={GEM_COLORS[c]} />;
const cost = (list: number[]) => list.map((n, c) => (n ? <span key={c} className="pip">{n}{gem(c)}</span> : null));

function Round({ state, moves, rematch, isBot, me: seatHere }: { state: State; moves: Moves; rematch: () => void; isBot: (seat: number) => boolean; me: number | null }) {
  /** Chỗ ngồi này do người đang nhìn máy điều khiển. */
  const own = (p: number) => (seatHere === null ? !isBot(p) : p === seatHere);
  const { players, turn, bank, shown, decks, nobles, over, winners, returning } = state;
  const [gems, setGems] = useState<number[]>([]);
  const [card, setCard] = useState<number | null>(null);
  const places = spots(players.length);
  useEffect(() => { setGems([]); setCard(null); }, [turn, returning]);
  useEffect(() => { feedback(over ? 'win' : 'step'); }, [turn, over]);
  useBrain(brain, state, moves, isBot);

  const human = !over && !isBot(turn) && own(turn);
  const mover = players[turn]!;
  const view = (id: number) => (
    <Face key={id} color={TINT[CARDS[id]!.color]} picked={card === id}
      icon={<>{CARDS[id]!.points || ''}{gem(CARDS[id]!.color)}</>} title={cost(CARDS[id]!.cost)}
      onClick={human && !returning ? () => setCard(card === id ? null : id) : undefined} />
  );

  return (
    <Table me={seatHere}
      seats={players.map((pl, p) => ({
        at: places[p]!,
        active: !over && p === turn,
        content: (
          <>
            <p className="name">{tr('{0}{1} · {2} điểm{3}', who(p), isBot(p) && tr(' (máy)'), pl.points, winners.includes(p) && tr(' · Thắng!'))}</p>
            <p className="hint">{tr('Đá: {0}', cost(pl.gems))}</p>
            <p className="hint">{tr('Thẻ: {0}', cost(bonus(pl)))}</p>
            {pl.held.length > 0 && <div className="face-row">{pl.held.map((id) => ((seatHere === null ? p === turn && human : p === seatHere) ? view(id) : <Face key={id} icon={<Glyph n="back" />} />))}</div>}
            {human && p === turn && returning && (
              <>
                <p className="hint">{tr('Quá 10 đá, chạm để trả')}</p>
                <div className="row">{GEMS.map((_, c) => pl.gems[c]! > 0 && <button key={c} className="big small" onClick={() => moves.give!(c)}>{gem(c)}</button>)}</div>
              </>
            )}
            {human && p === turn && !returning && (
              <div className="row">
                {gems.length > 0 && <button className="big small primary" disabled={take(state, gems) === state} onClick={() => { moves.take!(gems); setGems([]); }}>{tr('Lấy ')}{gems.map((c, i) => <span key={i}>{gem(c)}</span>)}</button>}
                {card !== null && price(mover, card) && <button className="big small primary" onClick={() => moves.buy!(card)}>{tr('Mua')}</button>}
                {card !== null && !mover.held.includes(card) && mover.held.length < 3 && <button className="big small" onClick={() => moves.reserve!(card)}>{tr('Giữ')}</button>}
                {pass(state) !== state && <button className="link" onClick={() => moves.pass!()}>{tr('Hết cách, bỏ lượt')}</button>}
              </div>
            )}
            {human && p === turn && !returning && gems.length > 0 && take(state, gems) === state && (
              <p className="hint">{tr('Lấy 3 đá khác màu, hoặc 2 đá cùng màu (khi còn từ 4).')}</p>
            )}
            {over && p === 0 && !seatHere && <button className="big small" onClick={rematch}>{tr('Ván mới')}</button>}
          </>
        ),
      }))}>
      <div className="row">
        {nobles.map((n) => <span key={n} className="noble"><Glyph n="crown" />3<small>{cost(NOBLES[n]!.need)}</small></span>)}
      </div>
      {[2, 1, 0].map((tier) => (
        <div key={tier} className="face-row">
          <Face icon={<Glyph n="back" />} title={tr('Hạng {0}: {1}', tier + 1, decks[tier]!.length)}
            onClick={human && !returning && mover.held.length < 3 ? () => moves.reserve!(-1 - tier) : undefined} />
          {shown[tier]!.map(view)}
        </div>
      ))}
      <div className="row bets">
        {GEMS.map((_, c) => (
          <button key={c} className="big small" disabled={!human || returning || c === GOLD || !bank[c]}
            onClick={() => setGems((l) => (l.length === 2 && l[0] === l[1] ? [c] : l.filter((x) => x === c).length === 2 ? [] : l.length >= 3 ? [c] : [...l, c]))}>
            {gem(c)} <span key={bank[c]} className="pop">{bank[c]}</span>
          </button>
        ))}
      </div>
    </Table>
  );
}

export function Game() {
  return (
    <Shell game={ThoNgoc} rules={RULES} rooms>
      {(state, moves, rematch, isBot, me) => <Round state={state} moves={moves} rematch={rematch} isBot={isBot} me={me} />}
    </Shell>
  );
}
