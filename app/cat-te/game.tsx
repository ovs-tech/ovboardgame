'use client';

import { who } from '../../lib/names';
import { useEffect, useState } from 'react';
import { bot } from '../../lib/cat-te/bot';
import { CatTe } from '../../lib/cat-te/game';
import { best, canBeat, type State } from '../../lib/cat-te/rules';
import { feedback } from '../../lib/feedback';
import { useBot } from '../bot';
import { Card } from '../cards';
import { Hand, widen } from '../hand';
import { flyFrom, Heap, useLaid } from '../pile';
import { Shell, type Moves } from '../shell';
import { seating, Table } from '../table';

const RULES = [
  'Mỗi người 6 lá, đánh 6 vòng. Người mở vòng đánh ngửa một lá.',
  'Người sau đè bằng lá cùng chất lớn hơn (A lớn nhất, 2 nhỏ nhất), không đè được hoặc không muốn thì úp bỏ một lá.',
  'Ai lớn nhất ăn vòng và mở vòng sau. Ăn được một trong 4 vòng đầu là có tùng.',
  'Hết vòng 4 ai chưa có tùng thì chết tùng, nghỉ. Ăn vòng 6 là thắng ván.',
  'Người thua mất 1 điểm, chết tùng mất 2, người thắng ăn hết. Chưa tính tới trắng.',
];
const name = (seat: number) => `${who(seat)}`;

function Round({ state, moves, isBot, seat }: { state: State; moves: Moves; isBot: (seat: number) => boolean; seat: number | null }) {
  const { turn, hands, plays, last, over, tung, dead, scores, winner, trick } = state;
  const [held, setHeld] = useState<number | null>(null); // người đang cầm bài lên
  const [picked, setPicked] = useState<number | null>(null);
  const places = seating(hands.length, seat);
  const dealAt = winner !== null && !isBot(winner) ? winner : 0;

  useEffect(() => {
    setPicked(null);
    setHeld((s) => (s === turn ? s : null));
  }, [turn, trick]);
  useEffect(() => {
    if (plays.length || last.length) feedback(over ? 'win' : 'step');
  }, [plays.length, trick, over]);
  useBot(!over && isBot(turn), () => {
    const [move, ...args] = bot(state);
    moves[move]!(...args);
  }, state);

  const canUp = picked !== null && canBeat(state, picked);
  const canFold = picked !== null && plays.length > 0;
  const shown = plays.length ? plays : last;
  const top = best(shown);
  // Các vòng trước nằm lại thành chồng.
  const laid = useLaid(
    [...last, ...plays].map((p) => ({ key: `${p.card}`, from: places[p.seat], node: <Card card={p.up ? p.card : null} /> })),
    !plays.length && !last.length,
  );
  const old = laid.filter((x) => !shown.some((p) => `${p.card}` === x.key));

  return (
    <Table me={seat}
      seats={hands.map((hand, p) => {
        const mine = !over && p === turn;
        const own = p === seat && !over;
        return {
          at: over ? places[p]! : widen(places, p, turn),
          active: mine,
          content: (
            <>
              <p className="name">
                {name(p)}{isBot(p) && ' (máy)'} · {scores[p]} điểm
                {dead[p] ? ' · chết tùng' : tung[p] ? ' · có tùng' : ''}{over && p === winner && ' · Thắng'}
              </p>
              {over ? (
                <div className="fan tiny">{hand.map((c) => <Card key={c} card={c} />)}</div>
              ) : !own && (seat !== null || !mine || isBot(p)) ? (
                <div className="fan tiny">{hand.map((c) => <Card key={c} card={null} />)}</div>
              ) : !own && held !== p ? (
                <button className="link" aria-label="Cầm bài lên" onClick={() => setHeld(p)}>
                  <span className="fan tight">{hand.map((c) => <Card key={c} card={null} />)}</span>
                  <span className="hint">Chạm để cầm bài lên</span>
                </button>
              ) : (
                <>
                  <Hand cards={hand} picked={picked === null ? [] : [picked]}
                    onPick={(c) => setPicked(picked === c ? null : c)}
                    onThrow={() => { if (mine && canUp) moves.play!(picked, true); }} />
                  {mine && (
                    <div className="row">
                      <button className="big small" disabled={!canFold} onClick={() => moves.play!(picked, false)}>Úp bỏ</button>
                      {seat === null && <button className="big small" onClick={() => setHeld(null)}>Cất bài</button>}
                      <button className="big small primary" disabled={!canUp} onClick={() => moves.play!(picked, true)}>Đánh</button>
                    </div>
                  )}
                </>
              )}
              {over && (seat === null ? p === dealAt : seat === 0 && p === 0) && <button className="big small" onClick={() => moves.again!()}>Chia bài</button>}
            </>
          ),
        };
      })}>
      <p className="hint">{over ? 'Hết ván' : `Vòng ${trick}/6${!plays.length && last.length ? ' · bài vòng trước' : ''}`}</p>
      {old.length > 0 && <Heap small items={old} />}
      <div className="trick">
        {shown.map((p) => (
          <figure key={`${p.seat}-${p.card}`} style={flyFrom(places[p.seat])}>
            <Card card={p.up ? p.card : null} />
            <figcaption>{p.seat + 1}{top?.seat === p.seat && ' ★'}</figcaption>
          </figure>
        ))}
      </div>
    </Table>
  );
}

export function Game() {
  return (
    <Shell game={CatTe} players={[2, 3, 4, 5, 6]} rules={RULES} rooms>
      {(state, moves, _, isBot, seat) => <Round state={state} moves={moves} isBot={isBot} seat={seat} />}
    </Shell>
  );
}
