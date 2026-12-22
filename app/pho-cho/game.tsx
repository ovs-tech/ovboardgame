'use client';

import { tr } from '../../lib/i18n';
import { Glyph } from '../card-art';
import { who } from '../../lib/names';
import { useEffect } from 'react';
import { feedback } from '../../lib/feedback';
import { brain } from '../../lib/pho-cho/bot';
import { PhoCho } from '../../lib/pho-cho/game';
import { canFill, DAYS, GOODS, ROOM, type State } from '../../lib/pho-cho/rules';
import { useBrain } from '../bot';
import { Shell, type Moves } from '../shell';
import { spots, Table } from '../table';

const RULES = [
  tr('Buôn bán 10 ngày. Mỗi lượt làm tối đa 3 việc: mua, bán, hoặc giao một đơn hàng.'),
  tr('Mua theo giá chợ, mua xong giá lên 1. Bán được giá chợ trừ 1, bán xong giá tụt 1. Kho chứa 6 món.'),
  tr('Giao đơn: đủ đúng các món trên phiếu thì nhận tiền công, đơn mới treo lên.'),
  tr('Qua ngày, một món hút khách tăng giá, một món ế giảm giá.'),
  tr('Hết 10 ngày, hàng tồn bán xổ nửa giá. Ai nhiều tiền nhất thắng.'),
];
const GOOD_ART = ['lua', 'gom', 'tra', 'phoHoi'] as const;
const good = (g: number, key?: number) => <Glyph key={key} n={GOOD_ART[g]!} />;
const bundle = (need: number[]) => need.flatMap((n, g) => Array.from({ length: n }, (_, i) => good(g, g * 100 + i)));

function Round({ state, moves, rematch, isBot, me }: { state: State; moves: Moves; rematch: () => void; isBot: (seat: number) => boolean; me: number | null }) {
  const { prices, stock, coins, orders, day, acts, news, turn, over, winners } = state;
  const places = spots(coins.length);
  useEffect(() => { feedback(over ? 'win' : 'step'); }, [turn, acts, over]);
  useBrain(brain, state, moves, isBot);
  const human = !over && !isBot(turn) && (me === null || me === turn);

  return (
    <Table me={me}
      seats={coins.map((money, p) => ({
        at: places[p]!,
        active: !over && p === turn,
        content: (
          <>
            <p className="name">{who(p)}{isBot(p) && tr(' (máy)')} · {money} {tr('xu')}{winners.includes(p) && tr(' · Thắng!')}</p>
            <p className="hint">{tr('Kho')} {stock[p]!.reduce((a, b) => a + b, 0)}/{ROOM}: {bundle(stock[p]!).map((art, i) => <span key={i} className="pop">{art}</span>)}{!stock[p]!.some(Boolean) && tr('trống')}</p>
            {human && p === turn && (
              <>
                <div className="row bets">
                  {GOODS.map((g, i) => <button key={i} className="chip-btn" disabled={!acts || money < prices[i]!} onClick={() => moves.buy!(i)}>{tr('Mua {0}', good(i))}</button>)}
                </div>
                <div className="row bets">
                  {GOODS.map((g, i) => <button key={i} className="chip-btn" disabled={!acts || !stock[p]![i]} onClick={() => moves.sell!(i)}>{tr('Bán {0}', good(i))}</button>)}
                </div>
                <button className="big small primary" onClick={() => moves.end!()}>{tr('Hết lượt (còn {0} việc)', acts)}</button>
              </>
            )}
            {over && p === 0 && !me && <button className="big small" onClick={rematch}>{tr('Chợ mới')}</button>}
          </>
        ),
      }))}>
      <p className="status">{tr('Ngày {0}/{1}', day, DAYS)}</p>
      <p className="hint">{news}</p>
      <div className="face-row">
        {GOODS.map((g, i) => <span key={i} className="noble">{good(i)} <span key={prices[i]} className="pop">{prices[i]} {tr('xu')}</span><small>{g.name}</small></span>)}
      </div>
      <div className="face-row">
        {orders.map((o, i) => (
          <button key={i} className="face-card order" disabled={!human || !acts || !canFill(state, i)} onClick={() => moves.fill!(i)}>
            <span>{bundle(o.need)}</span><b>{o.pay}</b><span>{tr('xu')}</span>
          </button>
        ))}
      </div>
    </Table>
  );
}

export function Game() {
  return (
    <Shell game={PhoCho} rules={RULES} rooms>
      {(state, moves, rematch, isBot, me) => <Round state={state} moves={moves} rematch={rematch} isBot={isBot} me={me} />}
    </Shell>
  );
}
