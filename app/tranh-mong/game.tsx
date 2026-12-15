'use client';

import { who } from '../../lib/names';
import { useEffect, useState } from 'react';
import { feedback } from '../../lib/feedback';
import { TranhMong } from '../../lib/tranh-mong/game';
import { GOAL, type State } from '../../lib/tranh-mong/rules';
import { Shell, type Moves } from '../shell';
import { Art } from './art';

const RULES = [
  'Mỗi người 6 lá tranh. Người kể chọn một lá và đặt cho nó một câu, một từ hay một tiếng hát, đừng quá dễ cũng đừng quá khó.',
  'Người khác chọn lá hợp câu đó nhất để đánh lạc hướng (3 người thì mỗi người góp 2 lá).',
  'Tranh được xáo và lật ra, mọi người đoán lá của người kể, không được chọn lá của mình.',
  'Có người đúng người sai: người kể và người đúng được 3. Ai cũng đúng hoặc ai cũng sai: người kể 0, người khác 2.',
  'Lá của bạn lừa được ai thì thêm 1 điểm mỗi phiếu (tối đa 3). Đủ 30 điểm thì thắng.',
];
const name = (p: number) => `${who(p)}`;

function Round({ state, moves, rematch, me }: { state: State; moves: Moves; rematch: () => void; me: number | null }) {
  const { hands, turn, teller, phase, clue, table, votes, scores, gained, over, winners } = state;
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [text, setText] = useState('');
  useEffect(() => { setOpen(false); setPicked(null); setText(''); feedback(over ? 'win' : 'step'); }, [turn, phase, over]);

  const cards = (list: number[], can: (c: number) => boolean, note?: (c: number) => string) => (
    <div className="gallery">
      {list.map((c) => (
        <figure key={c}>
          <button aria-pressed={picked === c} disabled={!can(c)} onClick={() => setPicked(c)}><Art card={c} /></button>
          {note && <figcaption>{note(c)}</figcaption>}
        </figure>
      ))}
    </div>
  );
  const scoreboard = (
    <p className="hint">{scores.map((s, p) => `${name(p)}: ${s}${gained[p] ? ` (+${gained[p]})` : ''}`).join(' · ')} / {GOAL}</p>
  );

  if (phase === 'mo') {
    return (
      <div className="split">
        <h2>“{clue}”</h2>
        {cards(table.map((t) => t.card), () => false, (c) => {
          const by = table.find((t) => t.card === c)!.by;
          const fans = votes.flatMap((v, p) => (v === c ? [p + 1] : []));
          return `${by === teller ? '⭐ ' : ''}${name(by)}${fans.length ? ` · phiếu: ${fans.join(', ')}` : ''}`;
        })}
        {scoreboard}
        {over && <p className="status">{winners.map(name).join(', ')} thắng!</p>}
        {(me === null || me === (over ? 0 : turn)) && (
          <button className="big small primary" onClick={() => (over ? rematch() : moves.proceed!())}>{over ? 'Ván mới' : 'Vòng sau'}</button>
        )}
      </div>
    );
  }
  if (me !== null && me !== turn) {
    return (
      <div className="split">
        {clue && <h2>“{clue}”</h2>}
        <p className="status">Đang chờ {name(turn)}…</p>
        {cards(hands[me]!, () => false)}
        {scoreboard}
      </div>
    );
  }
  if (me === null && !open) {
    return (
      <div className="split">
        {clue && <h2>“{clue}”</h2>}
        <p className="status">Đưa máy cho {name(turn)}</p>
        <button className="big primary" onClick={() => setOpen(true)}>Tôi là {name(turn)}</button>
        {scoreboard}
      </div>
    );
  }
  return (
    <div className="split">
      <h2>{phase === 'ke' ? 'Bạn là người kể' : `“${clue}”`}</h2>
      {phase === 'ke' && cards(hands[turn]!, () => true)}
      {phase === 'gop' && cards(hands[turn]!, () => true)}
      {phase === 'doan' && cards(table.map((t) => t.card), (c) => table.find((t) => t.card === c)!.by !== turn)}
      {phase === 'ke' && <input className="clue-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Câu của bạn" aria-label="Câu gợi ý" />}
      <button className="big small primary" disabled={picked === null || (phase === 'ke' && !text.trim())}
        onClick={() => {
          if (phase === 'ke') moves.tell!(picked, text);
          else if (phase === 'gop') moves.offer!(picked);
          else moves.vote!(picked);
          setPicked(null);
        }}>
        {phase === 'ke' ? 'Kể' : phase === 'gop' ? 'Góp tranh này' : 'Chọn tranh này'}
      </button>
    </div>
  );
}

export function Game() {
  return (
    <Shell game={TranhMong} players={[3, 4, 5, 6]} rules={RULES} rooms>
      {(state, moves, rematch, _, me) => <Round state={state} moves={moves} rematch={rematch} me={me} />}
    </Shell>
  );
}
