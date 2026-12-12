'use client';

import { useContext, useEffect, useRef, useState } from 'react';
import { bot } from '../../lib/tien-len/bot';
import { TienLen } from '../../lib/tien-len/game';
import { play, type State } from '../../lib/tien-len/rules';
import { feedback } from '../../lib/feedback';
import { useBot } from '../bot';
import { Card } from '../cards';
import { Shell, type Moves } from '../shell';
import { Rotation, spots, Table, toLocal, type Spot } from '../table';

const RULES = [
  'Tiến lên miền Nam, mỗi người 13 lá. Người giữ lá nhỏ nhất đi trước và phải đánh kèm lá đó.',
  'Chạm bài úp để cầm lên, chạm lá để chọn, vuốt về giữa bàn (hoặc bấm Đánh) để ra bài.',
  'Thứ tự: 3 nhỏ nhất, 2 (heo) lớn nhất; chất ♠ < ♣ < ♦ < ♥.',
  'Bộ: rác, đôi, ba, tứ quý, sảnh từ 3 lá, đôi thông từ 3 đôi. Sảnh và đôi thông không chứa 2.',
  '3 đôi thông chặt 1 heo; tứ quý chặt 1 heo, đôi heo, 3 đôi thông; 4 đôi thông chặt cả tứ quý.',
  'Bỏ lượt thì nghỉ tới hết vòng. Chưa tính tới trắng và thối heo.',
];
const name = (seat: number) => `Người ${seat + 1}`;
// Bài bay vào giữa bàn từ phía người đánh.
const FROM: Partial<Record<Spot, [string, string]>> = {
  b: ['0', '180px'], t: ['0', '-180px'], bl: ['-120px', '180px'], br: ['120px', '180px'], tl: ['-120px', '-180px'], tr: ['120px', '-180px'],
};

/** Bài đang cầm trên tay: chạm để chọn, vuốt về giữa bàn để đánh. */
function Hand({ cards, picked, onPick, onThrow }: {
  cards: number[];
  picked: number[];
  onPick: (card: number) => void;
  onThrow: () => void;
}) {
  const rotation = useContext(Rotation);
  const start = useRef<[number, number] | null>(null);
  return (
    <div className="fan tight hand"
      onPointerDown={(e) => { start.current = [e.clientX, e.clientY]; }}
      onPointerUp={(e) => {
        const from = start.current;
        start.current = null;
        if (from && toLocal(rotation, e.clientX - from[0], e.clientY - from[1])[1] < -40) onThrow();
      }}>
      {cards.map((c) => <Card key={c} card={c} selected={picked.includes(c)} onClick={() => onPick(c)} />)}
    </div>
  );
}

function Round({ state, moves, rematch, isBot }: {
  state: State;
  moves: Moves;
  rematch: () => void;
  isBot: (seat: number) => boolean;
}) {
  const [held, setHeld] = useState<number | null>(null); // người đang cầm bài lên
  const [picked, setPicked] = useState<number[]>([]);
  const { turn, table, over, ranking, hands, passed } = state;
  const places = spots(hands.length);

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

  // Ghế đang đánh nở hết cạnh để đủ chỗ xoè bài, người cùng cạnh dạt sang bên.
  const spotOf = (p: number): Spot => {
    const at = places[p]!;
    if (over || at.length === 1) return at;
    const active = places[turn]!;
    if (p === turn) return active[0] as Spot;
    return at[0] === active[0] ? (at[1] === 'l' ? 'ml' : 'mr') : at;
  };
  const ready = !over && play(state, picked) !== state;
  const throwPicked = () => { if (ready) moves.play!(picked); };

  return (
    <Table
      seats={hands.map((hand, p) => {
        const mine = !over && p === turn;
        const place = ranking.indexOf(p);
        return {
          at: spotOf(p),
          active: mine,
          content: (
            <>
              <p className="name">
                {name(p)}{isBot(p) && ' (máy)'} · {place >= 0 ? (place === 0 ? 'Nhất' : `Hạng ${place + 1}`) : `${hand.length} lá`}
                {passed[p] && ' · bỏ'}
              </p>
              {!mine || isBot(p) ? (
                <div className="fan tiny">{hand.map((c) => <Card key={c} card={null} />)}</div>
              ) : held !== p ? (
                <button className="link" aria-label="Cầm bài lên" onClick={() => setHeld(p)}>
                  <span className="fan tight">{hand.map((c) => <Card key={c} card={null} />)}</span>
                  <span className="hint">Chạm để cầm bài lên</span>
                </button>
              ) : (
                <>
                  <Hand cards={hand} picked={picked} onThrow={throwPicked}
                    onPick={(c) => setPicked((list) => (list.includes(c) ? list.filter((x) => x !== c) : [...list, c]))} />
                  <div className="row">
                    <button className="big small" disabled={!table} onClick={() => moves.pass!()}>Bỏ lượt</button>
                    <button className="big small" onClick={() => setHeld(null)}>Úp bài</button>
                    <button className="big small primary" disabled={!ready} onClick={throwPicked}>Đánh</button>
                  </div>
                </>
              )}
              {over && p === dealAt && <button className="big small" onClick={rematch}>Chia bài</button>}
            </>
          ),
        };
      })}>
      {table && !over && (
        <div className="fan tight pile" key={table.cards.join()}
          style={{ '--dx': FROM[places[table.by]!]?.[0], '--dy': FROM[places[table.by]!]?.[1] } as React.CSSProperties}>
          {table.cards.map((c) => <Card key={c} card={c} />)}
        </div>
      )}
      <p className="hint">{over ? 'Hết ván' : table ? `${name(table.by)} vừa đánh` : `${name(turn)} mở vòng`}</p>
    </Table>
  );
}

export function Game() {
  return (
    <Shell game={TienLen} title="Tiến lên" rules={RULES}>
      {(state, moves, rematch, isBot) => <Round state={state} moves={moves} rematch={rematch} isBot={isBot} />}
    </Shell>
  );
}
