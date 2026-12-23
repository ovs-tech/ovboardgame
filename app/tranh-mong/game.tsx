'use client';

import { tr } from '../../lib/i18n';
import { who } from '../../lib/names';
import { Fragment, useEffect, useState } from 'react';
import { feedback } from '../../lib/feedback';
import { brain } from '../../lib/tranh-mong/bot';
import { TranhMong } from '../../lib/tranh-mong/game';
import { GOAL, type State } from '../../lib/tranh-mong/rules';
import { useBrain } from '../bot';
import { Shell, type Moves } from '../shell';
import { Art } from './art';

const RULES = [
  tr('Mỗi người 6 lá tranh. Người kể chọn một lá và đặt cho nó một câu, một từ hay một tiếng hát, đừng quá dễ cũng đừng quá khó.'),
  tr('Người khác chọn lá hợp câu đó nhất để đánh lạc hướng (3 người thì mỗi người góp 2 lá).'),
  tr('Tranh được xáo và lật ra, mọi người đoán lá của người kể, không được chọn lá của mình.'),
  tr('Có người đúng người sai: người kể và người đúng được 3. Ai cũng đúng hoặc ai cũng sai: người kể 0, người khác 2.'),
  tr('Lá của bạn lừa được ai thì thêm 1 điểm mỗi phiếu (tối đa 3). Đủ 30 điểm thì thắng.'),
];
const name = (p: number) => `${who(p)}`;


function Round({ state, moves, rematch, me, isBot }: { state: State; moves: Moves; rematch: () => void; me: number | null; isBot: (seat: number) => boolean }) {
  const { hands, turn, teller, phase, clue, table, votes, scores, gained, over, winners } = state;
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [text, setText] = useState('');
  useBrain(brain, state, moves, isBot);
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
    <p className="hint">{scores.map((s, p) => <Fragment key={p}>{p > 0 && ' · '}<span data-seat={p}>{`${name(p)}: ${s}${gained[p] ? ` (+${gained[p]})` : ''}`}</span></Fragment>)} / {GOAL}</p>
  );

  if (phase === 'mo') {
    return (
      <div className="split">
        <h2>“{clue}”</h2>
        {cards(table.map((t) => t.card), () => false, (c) => {
          const by = table.find((t) => t.card === c)!.by;
          const fans = votes.flatMap((v, p) => (v === c ? [p + 1] : []));
          return `${by === teller ? '⭐ ' : ''}${name(by)}${fans.length ? tr(' · phiếu: {0}', fans.join(', ')) : ''}`;
        })}
        {scoreboard}
        {over && <p className="status">{tr('{0} thắng!', winners.map(name).join(', '))}</p>}
        {(me === null || me === (over ? 0 : turn) || (me === 0 && isBot(turn))) && (
          <button className="big small primary" onClick={() => (over ? rematch() : moves.proceed!())}>{over ? tr('Ván mới') : tr('Vòng sau')}</button>
        )}
      </div>
    );
  }
  // Máy đang kể, góp tranh hay chọn: người xem chờ.
  if (isBot(turn)) {
    return (
      <div className="split">
        {clue && <h2>“{clue}”</h2>}
        <p className="status">{tr('{0} (máy) đang chơi…', name(turn))}</p>
        {me !== null && cards(hands[me]!, () => false)}
        {scoreboard}
      </div>
    );
  }
  if (me !== null && me !== turn) {
    return (
      <div className="split">
        {clue && <h2>“{clue}”</h2>}
        <p className="status">{tr('Đang chờ {0}…', name(turn))}</p>
        {cards(hands[me]!, () => false)}
        {scoreboard}
      </div>
    );
  }
  if (me === null && !open) {
    return (
      <div className="split">
        {clue && <h2>“{clue}”</h2>}
        <p className="status">{tr('Đưa máy cho {0}', name(turn))}</p>
        <button className="big primary" onClick={() => setOpen(true)}>{tr('Tôi là {0}', name(turn))}</button>
        {scoreboard}
      </div>
    );
  }
  return (
    <div className="split">
      <h2>{phase === 'ke' ? tr('Bạn là người kể') : `“${clue}”`}</h2>
      {phase === 'ke' && cards(hands[turn]!, () => true)}
      {phase === 'gop' && cards(hands[turn]!, () => true)}
      {phase === 'doan' && cards(table.map((t) => t.card), (c) => table.find((t) => t.card === c)!.by !== turn)}
      {phase === 'ke' && <input className="clue-input" value={text} onChange={(e) => setText(e.target.value)} placeholder={tr('Câu của bạn')} aria-label={tr('Câu gợi ý')} />}
      <button className="big small primary" disabled={picked === null || (phase === 'ke' && !text.trim())}
        onClick={() => {
          if (phase === 'ke') moves.tell!(picked, text);
          else if (phase === 'gop') moves.offer!(picked);
          else moves.vote!(picked);
          setPicked(null);
        }}>
        {phase === 'ke' ? tr('Kể') : phase === 'gop' ? tr('Góp tranh này') : tr('Chọn tranh này')}
      </button>
    </div>
  );
}

export function Game() {
  return (
    <Shell game={TranhMong} players={[3, 4, 5, 6]} rules={RULES} rooms>
      {(state, moves, rematch, isBot, me) => <Round state={state} moves={moves} rematch={rematch} me={me} isBot={isBot} />}
    </Shell>
  );
}
