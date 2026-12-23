'use client';

import { icons } from '../goods';
import { tr } from '../../lib/i18n';
import { Glyph } from '../card-art';
import { who } from '../../lib/names';
import { useEffect, useState } from 'react';
import { feedback } from '../../lib/feedback';
import { brain } from '../../lib/ky-quan/bot';
import { CARDS, RES, TYPES, WONDERS, type Card, type Gain } from '../../lib/ky-quan/cards';
import { KyQuan } from '../../lib/ky-quan/game';
import { quote, score, type Action, type State } from '../../lib/ky-quan/rules';
import { useBrain } from '../bot';
import { CardDocs } from '../card-info';
import { cardDoc, DOCS, typeArt, wonderArt } from './docs';
import { GameLog } from '../log';
import { Face, Peek } from '../peek';
import { Heap } from '../pile';
import { Shell, type Moves } from '../shell';
import { spots, Table } from '../table';

const RULES = [
  tr('Ba thời đại, mỗi thời đại mỗi người 7 lá. Mỗi lượt chọn kín một lá, cùng lật, rồi chuyền phần còn lại cho hàng xóm.'),
  tr('Với lá đã chọn: xây nó, úp nó làm một tầng kỳ quan, hoặc bán lấy 3 xu.'),
  tr('Thiếu tài nguyên thì mua của hai hàng xóm, 2 xu một món (lá buôn bán giảm còn 1). Có lá tiền đề thì xây miễn phí.'),
  tr('Hết thời đại, so khiên với hai hàng xóm: thắng được 1, 3, 5 điểm theo thời đại, thua trừ 1.'),
  tr('Cuối ván cộng: quân sự, 3 xu 1 điểm, kỳ quan, công trình, phường hội và học thuật (bình phương mỗi loại, đủ bộ ba thêm 7).'),
];
const SYMBOLS = ['⚕️', '⚙️', '📖', '✳️'];
const effect = (g: Gain) => [
  g.make?.map((o) => o.map((r) => RES[r]).join('/')).join(''),
  g.vp ? `${g.vp}⭐` : '',
  g.coins ? `${g.coins}💰` : '',
  g.shields ? '🛡️'.repeat(g.shields) : '',
  g.science !== undefined ? SYMBOLS[g.science] : '',
  g.trade ? (g.trade === 'left' ? '⬅️1💰' : g.trade === 'right' ? '➡️1💰' : '↔️ tinh 1💰') : '',
  g.per ? tr('mỗi {0}', g.per.of.map((t) => (t === 'tang' ? tr('tầng') : t === 'thua' ? tr('trận thua') : TYPES[t].name)).join('+')) : '',
].filter(Boolean).join(' ');
const costText = (c: Card) => (c.price ? `${c.price}💰` : c.cost.map((r) => RES[r]).join('')) || tr('miễn phí');

function Round({ state, moves, rematch, isBot, me: seatHere }: { state: State; moves: Moves; rematch: () => void; isBot: (seat: number) => boolean; me: number | null }) {
  /** Chỗ ngồi này do người đang nhìn máy điều khiển. */
  const own = (p: number) => (seatHere === null ? !isBot(p) : p === seatHere);
  const { players, hands, turn, age, log, over, winners, choices } = state;
  const [picked, setPicked] = useState<number | null>(null);
  const places = spots(players.length);
  useEffect(() => setPicked(null), [turn, hands[turn]?.length]);
  useEffect(() => { if (log.length) feedback(over ? 'win' : 'step'); }, [log.join(), over]);
  useBrain(brain, state, moves, isBot);

  const panel = (p: number) => {
    const c = picked === null ? null : CARDS[picked]!;
    const next = WONDERS[players[p]!.wonder]!.stages[players[p]!.stages];
    const option = (type: Action['type'], label: string) => {
      const q = picked === null ? null : quote(state, p, { type, card: picked });
      const paid = q ? q.left + q.right + q.price : 0;
      return (
        <button className="chip-btn" disabled={!q} onClick={() => moves.choose!({ type, card: picked })}>
          {icons(label)}{paid > 0 && icons(` (${paid}💰)`)}
        </button>
      );
    };
    return (
      <>
        <div className="face-row">
          {hands[p]!.map((id, i) => (
            <Face key={i} color={TYPES[CARDS[id]!.type].color} info={cardDoc(CARDS[id]!)} picked={picked === id} icon={typeArt(CARDS[id]!)}
              title={<>{CARDS[id]!.name}<br />{effect(CARDS[id]!)}<br />{tr('giá {0}', costText(CARDS[id]!))}</>}
              onClick={p === turn ? () => setPicked(id) : undefined} />
          ))}
        </div>
        {c && p === turn && (
          <>
            {c.from && <p className="hint">{tr('Có {0} thì xây miễn phí', c.from)}</p>}
            <div className="row">
              {option('build', tr('Xây'))}
              {next && option('wonder', tr('Kỳ quan {0} → {1}', next.cost.map((r) => RES[r]).join(''), effect(next)))}
              {option('sell', tr('Bán 3💰'))}
            </div>
          </>
        )}
      </>
    );
  };

  return (
    <Table me={seatHere}
      seats={players.map((pl, p) => {
        const wonder = WONDERS[pl.wonder]!;
        const points = over ? score(state, p) : null;
        return {
          at: places[p]!,
          active: !over && p === turn,
          content: (
            <>
              <p className="name">{who(p)}{isBot(p) && tr(' (máy)')} · {wonderArt(pl.wonder)} {wonder.name} {pl.stages}/3{winners.includes(p) && tr(' · Thắng!')}</p>
              <p className="hint">{icons(tr('{0}💰 · {1} · quân {2}{3}', pl.coins, RES[wonder.res], pl.military, choices[p] && tr(' · đã chọn')))}</p>
              <p className="hint built">{pl.built.map((id, i) => <span key={i}>{i > 0 && ' · '}<span className="pop">{effect(CARDS[id]!)}</span></span>)}</p>
              {points && <p className="status">{icons(`${points.total}⭐`)}</p>}
              {points && <p className="hint">{tr('quân {0} · xu {1} · kỳ quan {2} · công trình {3} · học {4}', points.military, points.coins, points.wonder, points.cards, points.learning)}</p>}
              {!over && own(p) && (seatHere !== null || p === turn) && <Peek turnKey={`${turn}-${hands[p]!.length}`}>{panel(p)}</Peek>}
              {over && p === 0 && !seatHere && <button className="big small" onClick={rematch}>{tr('Ván mới')}</button>}
            </>
          ),
        };
      })}>
      <p className="status">{tr('Thời đại {0}', age)}</p>
      <p className="hint">{tr('Chuyền bài {0}', age === 2 ? '↺' : '↻')}</p>
      {state.laid && (
        <Heap items={state.laid.map((a, i) => ({
          key: `${i}`,
          from: places[a.seat],
          // Bán hay làm tầng kỳ quan thì lá úp.
          node: a.type === 'build' ? <Face color={TYPES[CARDS[a.card]!.type].color} icon={typeArt(CARDS[a.card]!)} title={CARDS[a.card]!.name} info={cardDoc(CARDS[a.card]!)} /> : <Face icon={<Glyph n="back" />} />,
        }))} />
      )}
      <GameLog lines={log} />
    </Table>
  );
}

export function Game() {
  return (
    <CardDocs.Provider value={DOCS}>
      <Shell game={KyQuan} players={[3, 4, 5, 6]} rules={RULES} rooms>
        {(state, moves, rematch, isBot, me) => <Round state={state} moves={moves} rematch={rematch} isBot={isBot} me={me} />}
      </Shell>
    </CardDocs.Provider>
  );
}
