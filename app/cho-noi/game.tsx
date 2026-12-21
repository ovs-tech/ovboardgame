'use client';

import { tr } from '../../lib/i18n';
import { Glyph } from '../card-art';
import { who } from '../../lib/names';
import { useEffect, useState } from 'react';
import { feedback } from '../../lib/feedback';
import { brain } from '../../lib/cho-noi/bot';
import { CARDS, CITIES, GODS, GOODS, KINDS } from '../../lib/cho-noi/data';
import { ChoNoi } from '../../lib/cho-noi/game';
import { MAX_ROUNDS, options, score, stallsOf, WIN_STALLS, type Arg, type State } from '../../lib/cho-noi/rules';
import { useBrain } from '../bot';
import { GameLog } from '../log';
import { Shell, type Moves } from '../shell';
import { spots, Table } from '../table';

const RULES = [
  tr('Mỗi người có một bộ bài hành động giống nhau. Đến lượt, đánh một lá ngửa ra và làm việc ghi trên lá đó.'),
  tr('Bàn là chín bến nối bằng đường sông. Chèo ghe tới bến, dựng sạp ở đó, rồi thu hàng, bán hàng lấy xu.'),
  tr('Lá đã đánh nằm ở chồng bỏ. Đánh lá "Về bến" để thu cả bài về tay và nhận 2 xu.'),
  tr('Lá "Đi chợ phiên" cho mua lá mới ở hàng bài chợ bằng hàng hoá. Mỗi lá mua đều thuộc một vị thần.'),
  tr('Hết ván khi có người dựng đủ 6 sạp, hết bài chợ, hoặc sau 14 vòng; mọi người chơi đủ vòng. Điểm: mỗi sạp 1 điểm, cộng điểm của từng vị thần nhân với số lá của thần đó bạn có.'),
];
const SEAT = ['#d94a4a', '#3b78c4', '#2f9e5c', '#d9a020'];
const GOOD_ART = ['lua', 'fish', 'tree', 'gom'] as const;
const goodIcon = (g: number, key?: number) => <Glyph key={key} n={GOOD_ART[g]!} />;
const bundle = (list: number[]) => list.map((g, i) => goodIcon(g, i));
const stock = (goods: number[]) => goods.map((n, g) => (n ? <span key={g}>{goodIcon(g)}×{n} </span> : null));
const cardName = (id: number) => `${KINDS[CARDS[id]!.kind].name}${CARDS[id]!.god >= 0 ? ` · ${GODS[CARDS[id]!.god]!.name}` : ''}`;

function optionLabel(state: State, card: number, [a, b]: Arg, p: number): string {
  const me = state.players[p]!;
  switch (CARDS[card]!.kind) {
    case 'move': return tr('Ghe {0} → {1}', a + 1, CITIES[b]!.name);
    case 'build': return tr('Dựng ở {0}', CITIES[me.boats[a]!]!.name);
    case 'sell': return tr('Bán {0}', GOODS[a]!.name);
    case 'market': return tr('Mua {0}', cardName(state.market[a]!));
    default: return tr('Đánh lá này');
  }
}

function MapView({ state }: { state: State }) {
  const edges = CITIES.flatMap((c, i) => c.adj.filter((j) => j > i).map((j) => [i, j] as const));
  return (
    <svg viewBox="0 0 300 230" className="cn-map" role="img" aria-label={tr('Chợ nổi')} style={{ width: '100%', maxHeight: '38vh' }}>
      <rect className="board-base" width="300" height="230" rx="10" fill="#cfe6df" />
      {edges.map(([i, j]) => <line key={`${i}-${j}`} x1={CITIES[i]!.x} y1={CITIES[i]!.y} x2={CITIES[j]!.x} y2={CITIES[j]!.y} stroke="#6fb2c9" strokeWidth="7" strokeLinecap="round" />)}
      {CITIES.map((c, i) => (
        <g key={i}>
          <circle cx={c.x} cy={c.y} r="15" fill={GOODS[c.good]!.color} stroke="#22160f" strokeWidth="2" />
          <text x={c.x} y={c.y + 4} fontSize="11" fontWeight="700" textAnchor="middle" fill="#22160f">{GOODS[c.good]!.name.slice(0, 1).toUpperCase()}</text>
          <text x={c.x} y={c.y - 19} fontSize="9" textAnchor="middle" fill="#22160f">{c.name}</text>
          {state.stalls[i]!.map((p, k) => <rect key={k} x={c.x - 15 + k * 9} y={c.y + 18} width="8" height="8" fill={SEAT[p]} stroke="#22160f" strokeWidth="1.2" />)}
          {state.players.flatMap((pl, p) => pl.boats.map((at, b) => (at === i && !(b === 1 && pl.boats[0] === at) ? { p, b } : null)).filter(Boolean)).map((x, k) => (
            <path key={k} d={`M${c.x + 17 + k * 7} ${c.y - 2} l5 -9 l5 9 z`} fill={SEAT[x!.p]} stroke="#22160f" strokeWidth="1.2" />
          ))}
        </g>
      ))}
    </svg>
  );
}

function Round({ state, moves, rematch, isBot, me }: { state: State; moves: Moves; rematch: () => void; isBot: (seat: number) => boolean; me: number | null }) {
  const { players, turn, over, winners, market, round, log, ending } = state;
  const places = spots(players.length);
  const [picked, setPicked] = useState<number | null>(null);
  useEffect(() => setPicked(null), [turn, players[turn]!.hand.length, players[turn]!.discard.length]);
  useEffect(() => { if (log.length) feedback(over ? 'win' : 'step'); }, [log.join(), over]);
  useBrain(brain, state, moves, isBot);
  const human = !over && !isBot(turn) && (me === null || me === turn);

  const panel = (p: number) => {
    const list = picked === null ? [] : options(state, p, picked);
    return (
      <>
        <div className="row bets">
          {players[p]!.hand.map((id) => (
            <button key={id} className={`chip-btn${picked === id ? ' on' : ''}`} onClick={() => setPicked(id)}>{cardName(id)}</button>
          ))}
        </div>
        {picked !== null && (
          <>
            <p className="hint">{KINDS[CARDS[picked]!.kind].note}</p>
            <div className="row bets">
              {list.length === 0 && <button className="chip-btn" onClick={() => moves.play!(picked, -1, -1)}>{tr('Đánh bỏ lá này')}</button>}
              {list.map((arg, i) => <button key={i} className="chip-btn" onClick={() => moves.play!(picked, arg[0], arg[1])}>{optionLabel(state, picked, arg, p)}</button>)}
            </div>
          </>
        )}
      </>
    );
  };

  return (
    <Table me={me}
      seats={players.map((pl, p) => {
        const points = over ? score(state, p) : null;
        return {
          at: places[p]!,
          color: SEAT[p],
          active: !over && p === turn,
          content: (
            <>
              <p className="name">{who(p)}{isBot(p) && tr(' (máy)')} · {pl.coins} {tr('xu')}{winners.includes(p) && tr(' · Thắng!')}</p>
              <p className="hint">{stock(pl.goods)} {tr('{0} sạp · tay {1} · bỏ {2}', stallsOf(state, p).length, pl.hand.length, pl.discard.length)}</p>
              {points && <p className="status">{tr('{0} điểm', points.total)}</p>}
              {points && <p className="hint">{tr('sạp {0}', points.stalls)} · {GODS.map((g, i) => (points.gods[i] ? `${g.name} ${points.gods[i]}` : null)).filter(Boolean).join(' · ')}</p>}
              {human && p === turn && panel(p)}
              {over && p === 0 && !me && <button className="big small" onClick={rematch}>{tr('Chợ mới')}</button>}
            </>
          ),
        };
      })}>
      <p className="status">{tr('Vòng {0}/{1}', round, MAX_ROUNDS)}{ending && !over && tr(' · vòng cuối')}</p>
      <MapView state={state} />
      <div className="face-row">
        {market.map((id, i) => (
          <span key={i} className="noble">{bundle(CARDS[id]!.cost)}<small>{cardName(id)}</small></span>
        ))}
      </div>
      <p className="hint">{tr('Đủ {0} sạp là hồi cuối.', WIN_STALLS)}</p>
      <GameLog lines={log} />
    </Table>
  );
}

export function Game() {
  return (
    <Shell game={ChoNoi} rules={RULES} rooms>
      {(state, moves, rematch, isBot, me) => <Round state={state} moves={moves} rematch={rematch} isBot={isBot} me={me} />}
    </Shell>
  );
}
