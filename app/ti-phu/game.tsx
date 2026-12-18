'use client';

import { tr } from '../../lib/i18n';
import { useEffect, useRef } from 'react';
import { brain } from '../../lib/ti-phu/bot';
import { TiPhu } from '../../lib/ti-phu/game';
import { assets, offer, rent, ROUNDS, SALARY, SQUARES, who, type State } from '../../lib/ti-phu/rules';
import { feedback } from '../../lib/feedback';
import { useBrain } from '../bot';
import { DiceCup, useThrow } from '../dice';
import { useDrag } from '../drag';
import { Shell, type Moves } from '../shell';
import { spots, Table } from '../table';
import { PieceHat } from '../skin-fx';

const COLORS = ['#c9363b', '#24784a', '#a86f00', '#2f63b5'];
const GROUPS = ['#8d6e63', '#38bdf8', '#e879a9', '#fb923c', '#ef4444', '#22c55e'];
const RULES = [
  tr('Giữ xúc xắc để lắc, thả để đổ; tự cầm quân của mình đi đúng số ô. Qua Xuất phát nhận {0}.', SALARY),
  tr('Vào đất chưa chủ thì được mua; vào đất người khác thì máy tự trả tiền thuê.'),
  tr('Vào đất của mình thì được xây thêm nhà (tối đa 3). Đủ cả nhóm màu thì tiền thuê đất trống gấp đôi.'),
  tr('Âm tiền thì máy tự bán đất lấy nửa giá, không đủ là phá sản.'),
  tr('Thắng khi còn lại một mình, hoặc giàu nhất sau {0} vòng.', ROUNDS),
];

// Vòng 28 ô quanh lưới 8×8, bắt đầu ở góc dưới phải, đi theo chiều kim đồng hồ.
const cell = (i: number): [number, number] =>
  i < 7 ? [7 - i, 7] : i < 14 ? [0, 14 - i] : i < 21 ? [i - 14, 0] : [7, i - 21];
const token = (seat: number, at: number): [number, number] => {
  const [x, y] = cell(at);
  return [x + 0.22 + (seat % 2) * 0.55, y + 0.66 + (seat > 1 ? 0.2 : 0)];
};

function Property({ state, moves, rematch, isBot, me }: {
  state: State;
  moves: Moves;
  rematch: () => void;
  isBot: (seat: number) => boolean;
  me: number | null;
}) {
  const { turn, pos, money, owner, houses, dice, phase, note, over, winner, round, out } = state;
  const { spin, rolling, throwDice } = useThrow();
  const faces = useRef<number[][]>(pos.map(() => [1, 6])); // mỗi người giữ mặt xúc xắc của mình
  if (dice) faces.current[turn] = dice;

  const moving = phase === 'move' && !rolling;
  const goal = dice ? (pos[turn]! + dice.reduce((a, b) => a + b, 0)) % SQUARES.length : null;
  const drag = useDrag((_, x, y) => {
    const [cx, cy] = cell(goal!);
    if (Math.abs(x - cx - 0.5) < 0.7 && Math.abs(y - cy - 0.5) < 0.7) moves.go!();
  }, `${turn}-${phase}`);

  const botTurn = !over && isBot(turn);
  const playable = !botTurn && (me === null || me === turn);
  useBrain(brain, state, moves, isBot, rolling, ([move, ...args]) => (move === 'roll' ? throwDice(() => moves.roll!()) : moves[move]!(...args)));
  const endAt = winner !== null && !isBot(winner) ? winner : 0;

  useEffect(() => {
    if (note) feedback(over ? 'win' : 'step');
  }, [note, over]);
  const here = pos[turn]!;
  const square = SQUARES[here]!;
  const places = spots(pos.length);

  const seats = pos.map((_, p) => ({
    at: places[p]!,
    color: COLORS[p],
    active: !over && p === turn,
    content: (
      <>
        <p className="name">{who(p)}{isBot(p) && tr(' (máy)')} · {out[p] ? tr('phá sản') : `${money[p]} (${assets(state, p)})`}</p>
        {!out[p] && !(p === turn && phase === 'buy' && playable) && (
          <DiceCup values={faces.current[p]!} spin={p === turn ? spin : 0} flying={p === turn && rolling} enabled={!over && playable && p === turn && phase === 'roll'}
            onThrow={() => throwDice(() => moves.roll!())} />
        )}
        {!over && playable && p === turn && phase === 'buy' && (
          <div className="deed" style={{ borderColor: square.kind === 'city' ? GROUPS[square.group] : '#1d2433' }}>
            <strong>{square.name}</strong>
            <div className="row">
              <button className="big small" onClick={() => moves.decide!(false)}>{tr('Thôi')}</button>
              <button className="big small primary" onClick={() => moves.decide!(true)}>
                {owner[here] === p ? tr('Xây') : tr('Mua')} {offer(state)}
              </button>
            </div>
          </div>
        )}
        {!over && botTurn && p === turn && <p className="hint">{tr('Máy đang đi…')}</p>}
        {!over && playable && p === turn && phase !== 'buy' && (
          <p className="hint" aria-live="polite">{phase === 'roll' ? tr('Giữ để lắc, thả để đổ') : rolling ? '…' : tr('Đi {0}: kéo quân của bạn', dice!.join(' + '))}</p>
        )}
        {over && p === (me === null ? endAt : 0) && !me && <button className="big small" onClick={rematch}>{tr('{0} thắng! Chơi lại', who(winner!))}</button>}
      </>
    ),
  }));

  return (
    <Table me={me} seats={seats}>
      <svg viewBox="0 0 8 8" className="board" role="img" aria-label={tr('Bàn cờ mua đất')} {...drag.props}>
        <rect x={1.02} y={1.02} width={5.96} height={5.96} fill="#cfe3cf" className="board-base" />
        {SQUARES.map((q, i) => {
          const [x, y] = cell(i);
          const held = owner[i];
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <rect x={0.02} y={0.02} width={0.96} height={0.96} fill={held === null || held === undefined ? '#f4efe3' : `${COLORS[held]}66`} />
              {q.kind === 'city' && <rect x={0.02} y={0.02} width={0.96} height={0.18} fill={GROUPS[q.group]} />}
              <text x={0.5} y={0.38} className="tile">{q.name}</text>
              {'price' in q && <text x={0.5} y={0.54} className="tile small">{held === null ? q.price : tr('thuê {0}', rent(state, i))}</text>}
              <text x={0.5} y={0.18} className="tile small">{'▲'.repeat(houses[i]!)}</text>
              {drag.active !== null && i === goal && <rect x={0.06} y={0.06} width={0.88} height={0.88} className="capture" />}
            </g>
          );
        })}
        {/* Quân đang tới lượt vẽ sau cùng để không bị quân khác đè, còn cầm được. */}
        {pos.map((_, i) => (turn + 1 + i) % pos.length).map((seat) => {
          if (out[seat]) return null;
          const p = pos[seat]!;
          const mine = !over && playable && seat === turn && moving;
          const lifted = drag.held?.id === seat;
          const [x, y] = lifted ? [drag.held!.x, drag.held!.y] : token(seat, p);
          return (
            <g key={seat} className={mine ? 'token mine' : 'token'} data-piece={mine ? seat : undefined} aria-label={who(seat)}
              style={{
                transform: `translate(${x}px, ${y}px) scale(${lifted ? 1.8 : 1})`,
                transition: isBot(seat) || (me !== null && me !== seat) ? 'transform .5s' : undefined, // quân người khác trượt cho dễ theo dõi
              }}>
              <circle r={0.19} fill={COLORS[seat]} stroke="#1d2433" strokeWidth={0.04} />
              <PieceHat r={0.19} />
              {mine && <><circle r={0.29} className="halo" /><circle r={0.55} fill="transparent" /></>}
            </g>
          );
        })}
        <g transform="translate(4 3.6)" className="ledger">
          <text y={0}>{tr('Vòng {0}/{1}', round, ROUNDS)}</text>
          {!rolling && note && note.split('. ').map((line, i) => <text key={i} y={0.5 * (i + 1)} className="note">{line}</text>)}
        </g>
      </svg>
    </Table>
  );
}

export function Game() {
  return (
    <Shell game={TiPhu} rules={RULES} rooms>
      {(state, moves, rematch, isBot, me) => <Property state={state} moves={moves} rematch={rematch} isBot={isBot} me={me} />}
    </Shell>
  );
}
