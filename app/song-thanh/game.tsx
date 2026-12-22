'use client';

import { tr } from '../../lib/i18n';
import { useEffect, useState } from 'react';
import { feedback } from '../../lib/feedback';
import { who } from '../../lib/names';
import { brain } from '../../lib/song-thanh/bot';
import { CARDS, RES, TYPES, WONDERS, type Card, type Gain } from '../../lib/song-thanh/cards';
import { SongThanh } from '../../lib/song-thanh/game';
import { open, quote, ROWS, score, START, symbols, type State } from '../../lib/song-thanh/rules';
import { useBrain } from '../bot';
import { GameLog } from '../log';
import { Shell, type Moves } from '../shell';
import { Table } from '../table';

const RULES = [
  tr('Hai người lần lượt lấy một lá còn hở ra ở kim tự tháp (không bị lá nào đè lên). Mỗi lượt: xây lá đó, bán lấy xu, hoặc úp nó làm một kỳ quan của mình.'),
  tr('Thiếu tài nguyên thì mua, mỗi món 2 xu cộng số món đối thủ đang làm ra. Lá nguyên liệu và thủ công tự làm ra tài nguyên cho bạn.'),
  tr('Lá quân sự đẩy biên về phía đối thủ. Biên qua mốc 3 và 6 thì đối thủ mất 2 và 5 xu; đẩy tới 9 là thắng ngay.'),
  tr('Gom đủ 6 ký hiệu học thuật khác nhau cũng thắng ngay. Mỗi ký hiệu có hai lá thì được thêm 4 điểm cuối ván.'),
  tr('Hết ba thời đại mà chưa ai thắng ngay: cộng lá, kỳ quan, 3 xu 1 điểm, phần biên và học thuật. Nhiều điểm nhất thắng.'),
];
const SYMBOLS = ['⚕️', '⚙️', '📖', '✳️', '🔭', '🧭'];
const effect = (g: Gain) => [
  g.make?.map((r) => RES[r]).join(''),
  g.vp ? `${g.vp}⭐` : '',
  g.coins ? `${g.coins}💰` : '',
  g.shields ? '🛡️'.repeat(g.shields) : '',
  g.science !== undefined ? SYMBOLS[g.science] : '',
  g.again ? tr('+lượt') : '',
].filter(Boolean).join(' ');
const costText = (c: Card) => [c.res.map((r) => RES[r]).join(''), c.coin ? `${c.coin}💰` : ''].filter(Boolean).join(' ') || tr('miễn phí');

function Round({ state, moves, rematch, isBot, me }: { state: State; moves: Moves; rematch: () => void; isBot: (seat: number) => boolean; me: number | null }) {
  const { players, pyramid, turn, age, front, log, over, winners } = state;
  const [picked, setPicked] = useState<number | null>(null);
  useEffect(() => setPicked(null), [turn, pyramid.filter((c) => c < 0).length]);
  useEffect(() => { if (log.length) feedback(over ? 'win' : 'step'); }, [log.join(), over]);
  useBrain(brain, state, moves, isBot);
  const mine = (p: number) => !over && p === turn && !isBot(p) && (me === null || me === p);

  const panel = (p: number) => {
    const go = (type: 'build' | 'sell' | 'wonder', wonder?: number) => {
      const q = picked === null ? null : quote(state, p, { type, slot: picked, wonder });
      return { q, run: () => moves.act!({ type, slot: picked, wonder }) };
    };
    const btn = (label: string, type: 'build' | 'sell' | 'wonder', wonder?: number) => {
      const { q, run } = go(type, wonder);
      return <button key={`${type}${wonder}`} className="chip-btn" disabled={!q} onClick={run}>{label}{q && q.cost !== 0 && ` (${q.cost > 0 ? '-' : '+'}${Math.abs(q.cost)}💰)`}</button>;
    };
    return picked === null ? <p className="hint">{tr('Chọn một lá còn hở ở giữa bàn')}</p> : (
      <div className="row">
        {btn(tr('Xây'), 'build')}
        {players[p]!.wonders.filter((w) => !w.done).map((w) => btn(`${WONDERS[w.id]!.name} ${WONDERS[w.id]!.cost.map((r) => RES[r]).join('')}`, 'wonder', w.id))}
        {btn(tr('Bán'), 'sell')}
      </div>
    );
  };

  const seat = (p: number) => {
    const pl = players[p]!;
    const points = over ? score(state, p) : null;
    const syms = [...new Set(symbols(pl))].sort().map((x) => SYMBOLS[x]).join('');
    return {
      at: p === 0 ? ('b' as const) : ('t' as const),
      active: !over && p === turn,
      content: (
        <>
          <p className="name">{who(p)}{isBot(p) && tr(' (máy)')}{winners.includes(p) && tr(' · Thắng!')}</p>
          <p className="hint">{tr('{0}💰 · biên {1} · {2}', pl.coins, p === 0 ? front : -front, syms || '—')}</p>
          <p className="hint built">{pl.built.map((id, i) => <span key={id}>{i > 0 && ' · '}<span className="pop">{effect(CARDS[id]!)}</span></span>)}</p>
          <p className="hint">{pl.wonders.map((w) => `${WONDERS[w.id]!.name}${w.done ? ' ✔' : ''}`).join(' · ')}</p>
          {points && <p className="status">{points.total}⭐</p>}
          {points && <p className="hint">{tr('lá {0} · kỳ quan {1} · biên {2} · học {3} · xu {4}', points.cards, points.wonders, points.military, points.learning, points.coins)}</p>}
          {mine(p) && panel(p)}
          {over && p === 0 && me === null && <button className="big small" onClick={rematch}>{tr('Ván mới')}</button>}
        </>
      ),
    };
  };

  return (
    <Table me={me} seats={[seat(0), seat(1)]}>
      <p className="status">{tr('Thời đại {0}', age)}{over && state.by && ` · ${state.by === 'quan' ? tr('thắng quân sự') : state.by === 'hoc' ? tr('thắng học thuật') : tr('tính điểm')}`}</p>
      <div className="pyramid" role="group" aria-label={tr('Kim tự tháp lá bài')} style={{ display: 'grid', gap: 4, justifyItems: 'center' }}>
        {ROWS.map((n, r) => (
          <div key={r} className="row" style={{ display: 'flex', gap: 4, justifyContent: 'center' }}>
            {Array.from({ length: n }, (_, c) => {
              const slot = START[r]! + c;
              const id = pyramid[slot]!;
              if (id < 0) return <span key={c} className="gone-card" style={{ width: 64, height: 54 }} />;
              const card = CARDS[id]!;
              const ready = open(state, slot);
              return (
                <button key={c} disabled={!ready || over} onClick={() => setPicked(slot)} title={`${card.name} · ${costText(card)}`}
                  style={{ width: 64, height: 54, fontSize: 10, lineHeight: 1.1, padding: 2, borderRadius: 6, background: TYPES[card.type].color, color: '#22160f',
                    border: picked === slot ? '3px solid #22160f' : '1px solid #22160f', opacity: ready ? 1 : 0.45 }}>
                  <b>{card.name}</b><br />{effect(card)}<br />{costText(card)}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <GameLog lines={log} />
    </Table>
  );
}

export function Game() {
  return (
    <Shell game={SongThanh} players={[2]} rules={RULES} rooms>
      {(state, moves, rematch, isBot, me) => <Round state={state} moves={moves} rematch={rematch} isBot={isBot} me={me} />}
    </Shell>
  );
}
