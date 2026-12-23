'use client';

import { icons } from '../goods';
import { tr } from '../../lib/i18n';
import { who } from '../../lib/names';
import { useEffect, useState } from 'react';
import { feedback } from '../../lib/feedback';
import { brain } from '../../lib/lang-nghe/bot';
import { CARDS, CONTESTS, FACS, FAC_COLOR, SIGNS, SPACES } from '../../lib/lang-nghe/cards';
import { LangNghe } from '../../lib/lang-nghe/game';
import { BONUS_AT, canPlace, GOAL, ROUNDS, TOP, type State } from '../../lib/lang-nghe/rules';
import { useBrain } from '../bot';
import { CardDocs } from '../card-info';
import { cardDoc, cardLine, DOCS, gainText, signArt } from './docs';
import { GameLog } from '../log';
import { Face, Peek } from '../peek';
import { Shell, type Moves } from '../shell';
import { spots, Table } from '../table';

const RULES = [
  tr('Mỗi người có 2 thợ và bộ bài riêng. Mỗi vòng rút 5 lá; đến lượt thì đặt một lá cùng một thợ vào ô trống có dấu hiệu giống lá đó, nhận phần của ô và của lá.'),
  tr('Hoặc lộ bài: các lá còn trên tay thành lực mua (để mua lá ngoài chợ vào bộ bài) và sức (cộng với 2 sức mỗi dân phu để dự hội thi cuối vòng). Lộ rồi thì nghỉ hết vòng.'),
  tr('Cuối vòng mỗi người đều lộ, ai đông sức nhất lĩnh phần thưởng hội thi, kế đó lĩnh phần nhì; hoà ở đầu thì chia phần nhì.'),
  tr('Ba làng có thanh danh: đạt 3 thì được 1 điểm; hết ván, ai dẫn đầu một làng từ 4 trở lên thêm 1 điểm.'),
  tr('Ván dừng khi có người đủ 10 điểm hoặc sau 8 vòng. Điểm cao nhất thắng.'),
];

function Round({ state, moves, rematch, isBot, me: seatHere }: { state: State; moves: Moves; rematch: () => void; isBot: (seat: number) => boolean; me: number | null }) {
  const own = (p: number) => (seatHere === null ? !isBot(p) : p === seatHere);
  const lone = seatHere === null && state.players.filter((_, p) => !isBot(p)).length === 1;
  const { players, market, board, turn, phase, round, log, over, winners } = state;
  const [picked, setPicked] = useState<number | null>(null);
  const places = spots(players.length);
  const contest = CONTESTS[Math.min(round, ROUNDS) - 1]!;
  useEffect(() => setPicked(null), [turn, phase, players[turn]?.hand.length]);
  useEffect(() => { if (log.length) feedback(over ? 'win' : 'step'); }, [log.join(), over]);
  useBrain(brain, state, moves, isBot);

  const panel = (p: number) => {
    const pl = players[p]!;
    const mine = p === turn;
    return (
      <>
        <div className="face-row">
          {pl.hand.map((id, i) => (
            <Face key={i} color={SIGNS[CARDS[id]!.sign]!.color} icon={signArt(CARDS[id]!.sign)} info={cardDoc(CARDS[id]!)} picked={picked === id}
              title={<>{CARDS[id]!.name}<br />{cardLine(CARDS[id]!)}</>}
              onClick={mine && phase === 'act' ? () => setPicked(id) : undefined} />
          ))}
        </div>
        {mine && phase === 'act' && (
          <>
            {picked !== null && (
              <div className="row">
                {SPACES.map((sp, i) => (
                  <button key={i} className="chip-btn" disabled={!canPlace(state, p, { card: picked, space: i })} onClick={() => moves.place!({ card: picked, space: i })}>
                    {sp.name}
                  </button>
                ))}
              </div>
            )}
            <div className="row"><button className="chip-btn" onClick={() => moves.reveal!()}>{tr('Lộ bài')}</button></div>
          </>
        )}
        {mine && phase === 'buy' && (
          <>
            <p className="hint">{tr('Còn {0} lực mua', pl.power)}</p>
            <div className="face-row">
              {market.map((id, i) => (
                <Face key={`${id}-${i}`} color={SIGNS[CARDS[id]!.sign]!.color} icon={signArt(CARDS[id]!.sign)} info={cardDoc(CARDS[id]!)}
                  title={<>{CARDS[id]!.name}<br />{cardLine(CARDS[id]!)}<br />{tr('giá {0}', CARDS[id]!.cost)}</>}
                  onClick={CARDS[id]!.cost <= pl.power ? () => moves.buy!(i) : undefined} />
              ))}
            </div>
            <div className="row"><button className="chip-btn" onClick={() => moves.done!()}>{tr('Xong')}</button></div>
          </>
        )}
      </>
    );
  };

  return (
    <Table me={seatHere}
      seats={players.map((pl, p) => ({
        at: places[p]!,
        active: !over && p === turn,
        content: (
          <>
            <p className="name">{who(p)}{isBot(p) && tr(' (máy)')} · {icons(`${pl.vp}⭐`)}{winners.includes(p) && tr(' · Thắng!')}</p>
            <p className="hint ln-goods"><span>{icons(`${pl.xu}💰`)}</span><span>{icons(`${pl.gao}🌾`)}</span><span>{icons(`${pl.troops}👥`)}</span><span>{tr('thợ {0}', pl.workers)}</span>{pl.done && <span>{tr(' · đã lộ bài')}</span>}</p>
            {/* Thanh danh ba làng: mỗi làng một hàng ô, ô thứ BONUS_AT viền vàng là mốc được điểm. */}
            <div className="ln-tracks">
              {FACS.map((f, k) => (
                <div key={k} style={{ '--fac': FAC_COLOR[k] } as React.CSSProperties} role="img" aria-label={`${f} ${pl.fac[k]}/${TOP}`}>
                  <span>{f}</span>
                  {Array.from({ length: TOP }, (_, i) => <i key={i} className={`${i < pl.fac[k]! ? 'on pop' : ''}${i + 1 === BONUS_AT ? ' mark' : ''}`} />)}
                </div>
              ))}
            </div>
            {pl.played.length + pl.shown.length > 0 && (
              <p className="ln-played">
                {[...pl.played, ...pl.shown].map((id, i) => <span key={`${id}-${i}`} className="drop-chip" style={{ '--tint': SIGNS[CARDS[id]!.sign]!.color } as React.CSSProperties}>{signArt(CARDS[id]!.sign)}{CARDS[id]!.name}</span>)}
              </p>
            )}
            <p className="hint">{tr('bộ bài {0}', pl.deck.length + pl.discard.length + pl.hand.length + pl.played.length + pl.shown.length)}</p>
            {!over && own(p) && (lone ? panel(p) : (seatHere !== null || p === turn) && <Peek turnKey={`${turn}-${phase}-${pl.hand.length}`}>{panel(p)}</Peek>)}
            {over && p === 0 && !seatHere && <button className="big small" onClick={rematch}>{tr('Ván mới')}</button>}
          </>
        ),
      }))}>
      <p className="status">{tr('Vòng {0}/{1}', round, ROUNDS)} · {icons(tr('đích {0}⭐', GOAL))}</p>
      <p className="hint ln-contest">{icons(tr('Hội thi: {0} — nhất {1}, nhì {2}', contest.name, gainText(contest.first), gainText(contest.second)))}</p>
      <section className="ln-mat">
        <h3>{tr('Ô hành động')}</h3>
        <div className="face-row ln-spaces">
          {SPACES.map((sp, i) => (
            <div key={i} className={`ln-space${board[i] === null ? '' : ' taken-space'}`}>
              <Face color={SIGNS[sp.sign]!.color} icon={signArt(sp.sign)}
                title={<>{sp.name}<br />{sp.pay ? `${tr('trả')} ${gainText(sp.pay)} → ` : ''}{gainText(sp.gain)}</>} />
              {board[i] !== null && <span className="ln-worker drop-chip">{who(board[i]!)}</span>}
            </div>
          ))}
        </div>
      </section>
      {phase !== 'buy' && (
        <section className="ln-mat market">
          <h3>{tr('Chợ')}</h3>
          <div className="face-row">
            {market.map((id, i) => <Face key={`${id}-${i}`} color={SIGNS[CARDS[id]!.sign]!.color} icon={signArt(CARDS[id]!.sign)} info={cardDoc(CARDS[id]!)}
              title={<>{CARDS[id]!.name}<br />{cardLine(CARDS[id]!)}<br />{tr('giá {0}', CARDS[id]!.cost)}</>} />)}
          </div>
        </section>
      )}
      <GameLog lines={log} />
    </Table>
  );
}

export function Game() {
  return (
    <CardDocs.Provider value={DOCS}>
      <Shell game={LangNghe} players={[2, 3, 4]} rules={RULES} rooms>
        {(state, moves, rematch, isBot, me) => <Round state={state} moves={moves} rematch={rematch} isBot={isBot} me={me} />}
      </Shell>
    </CardDocs.Provider>
  );
}
