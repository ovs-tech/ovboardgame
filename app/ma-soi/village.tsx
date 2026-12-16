'use client';
// Các màn quanh bàn tròn: đêm, ngày, bỏ phiếu, thợ săn, trưởng làng, kết thúc.
import { tr } from '../../lib/i18n';
import { who } from '../../lib/names';
import { useEffect, useState } from 'react';
import { feedback } from '../../lib/feedback';
import { ROLES } from '../../lib/ma-soi/roles';
import { TIE, type State, type Winner } from '../../lib/ma-soi/rules';
import type { Moves } from '../shell';
import { Night } from './night';
import { VillageReport } from './report';
import { pointing } from '../../lib/ma-soi/bot';
import type { RoomState } from '../../lib/ma-soi/room';
import { Ring, useBots } from './ring';
import { useSay } from './say';

const DEBATE = 180; // giây tranh luận

export const WINNERS: Record<Winner, string> = {
  village: tr('Dân làng thắng'),
  wolf: tr('Sói thắng'),
  lovers: tr('Cặp đôi thắng'),
  piper: tr('Người thổi sáo thắng'),
  whitewolf: tr('Sói trắng thắng'),
  angel: tr('Thiên thần thắng'),
  none: tr('Không còn ai, hòa'),
};

/** Đồng hồ tranh luận. ponytail: tải lại trang thì đếm lại từ đầu, không lưu vào ván. */
function Clock() {
  const [end] = useState(() => Date.now() + DEBATE * 1000);
  const [left, setLeft] = useState(DEBATE);
  useEffect(() => {
    const timer = setInterval(() => setLeft(Math.max(0, Math.ceil((end - Date.now()) / 1000))), 250);
    return () => clearInterval(timer);
  }, [end]);
  useEffect(() => { if (left === 0) feedback('kick'); }, [left]);
  return <p className="ms-clock">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</p>;
}

/** Ai vừa bị loại và những điều cả làng được biết. */
export function News({ state, when, quiet }: { state: State; when: string; quiet?: boolean }) {
  const names = state.deaths.map((i) =>
    `${who(i)}${state.config.reveal ? ` (${ROLES[state.roles[i]!].name})` : ''}`);
  const line = names.length ? tr('{0} làng mất {1}.', when, names.join(', ')) : tr('{0} không ai bị loại.', when);
  useSay(quiet ? '' : [line, ...state.notes].join(' '));
  return (
    <>
      <p><strong>{line}</strong></p>
      {state.notes.map((n) => <p key={n} className="ms-gold">{n}</p>)}
    </>
  );
}

/** Chọn một ghế rồi bấm nút: bỏ phiếu, thợ săn bắn, bầu trưởng làng. */
function Choose({ state, title, hint, confirm, other, onConfirm }: {
  state: State;
  title: string;
  hint: string;
  confirm: string;
  other?: [string, () => void][];
  onConfirm: (seat: number) => void;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  useSay(title);
  return (
    <Ring state={state} picked={picked === null ? [] : [picked]}
      allowed={state.alive.flatMap((a, i) => (a ? [i] : []))} onPick={setPicked}>
      <h2>{title}</h2>
      <p>{hint}</p>
      <h2 className="ms-red">{picked === null ? '…' : `${who(picked)}`}</h2>
      {picked !== null && <button className="ms-button red" onClick={() => onConfirm(picked)}>{confirm}</button>}
      {other?.map(([label, run]) => <button key={label} className="ms-button" onClick={run}>{label}</button>)}
    </Ring>
  );
}

/** Đầu đêm: đợi cả làng nhắm mắt rồi mới gọi vai đầu tiên. */
function Nightfall({ state, moves }: { state: State; moves: Moves }) {
  const [asleep, setAsleep] = useState(false);
  useSay(asleep ? '' : tr('Trời tối rồi. Cả làng nhắm mắt.'));
  if (asleep) return <Night key={state.steps.length} state={state} moves={moves} />;
  return (
    <Ring state={state}>
      <h2>{tr('Đêm thứ {0}', state.night)}</h2>
      <p>{tr('Đặt máy giữa bàn, cả làng nhắm mắt. Ai được gọi mới mở mắt.')}</p>
      <button className="ms-button gold" onClick={() => setAsleep(true)}>{tr('Cả làng đã nhắm mắt')}</button>
    </Ring>
  );
}

function Day({ state, moves }: { state: State; moves: Moves }) {
  const { captain } = state;
  return (
    <Ring state={state}>
      <h2>{tr('Trời sáng rồi')}</h2>
      <News state={state} when={tr('Đêm qua')} />
      <Clock />
      <p>{tr('Thời gian tranh luận{0}', captain !== null && tr(' · Trưởng làng: {0}', who(captain)))}</p>
      <button className="ms-button gold" onClick={() => moves.startVote!()}>{tr('Bỏ phiếu')}</button>
    </Ring>
  );
}

/** Kết thúc: biên bản trước, gấp lại thì thấy vai cả làng. */
function End({ state, moves }: { state: State; moves: Moves }) {
  const { winner, config } = state;
  const [report, setReport] = useState(true);
  return (
    <>
      <Ring state={state}>
        <h2 className={winner === 'village' ? 'ms-gold' : 'ms-red'}>{WINNERS[winner!]}</h2>
        {state.notes.map((n) => <p key={n}>{n}</p>)}
        <button className="ms-button gold" onClick={() => moves.deal!(config)}>{tr('Chơi lại')}</button>
        <button className="ms-button" onClick={() => moves.reconfigure!()}>{tr('Đổi vai')}</button>
        <button className="ms-button" onClick={() => setReport(true)}>{tr('Xem biên bản')}</button>
      </Ring>
      {report && (
        <VillageReport state={state} title={WINNERS[winner!]} onClose={() => setReport(false)}
          onAgain={() => moves.deal!(config)} onRoles={() => moves.reconfigure!()} />
      )}
    </>
  );
}

export function Village({ state, moves }: { state: State; moves: Moves }) {
  const { phase, captain, config } = state;
  const isBot = useBots();
  useEffect(() => { if (phase === 'end') feedback('win'); }, [phase]);

  if (phase === 'night') return <Nightfall key={state.night} state={state} moves={moves} />;
  if (phase === 'day') return <Day state={state} moves={moves} />;
  if (phase === 'captain' || phase === 'successor') {
    return (
      <Choose key={phase} state={state}
        title={phase === 'captain' ? tr('Bầu trưởng làng') : tr('Trưởng làng trăn trối')}
        hint={phase === 'captain' ? tr('Cả làng bầu một người.') : tr('Trưởng làng vừa mất chỉ người kế vị.')}
        confirm={tr('Trao chức')} onConfirm={(seat) => moves.elect!(seat)} />
    );
  }
  if (phase === 'shoot') {
    return (
      <Choose key={`shoot-${state.shooters[0]}`} state={state} title={tr('Thợ săn nổ súng')}
        hint={tr('{0} là thợ săn, được bắn theo một người.', who(state.shooters[0]!))}
        confirm={tr('Bắn')} onConfirm={(seat) => moves.shoot!(seat)} other={[[tr('Không bắn'), () => moves.shoot!(-1)]]} />
    );
  }
  if (phase === 'vote') {
    const other: [string, () => void][] = [[tr('Không loại ai'), () => moves.vote!(null)]];
    if (config.cards.includes('scapegoat')) other.unshift([tr('Hòa phiếu'), () => moves.vote!(TIE)]);
    const extra = [
      captain !== null && tr('Trưởng làng ({0}): phiếu tính đôi.', who(captain)),
      state.marked !== null && state.alive[state.marked] && tr('{0} bị quạ nguyền: thêm 2 phiếu.', who(state.marked)),
      // Máy không nói được, nên báo máy chỉ ai để quản trò tính cùng phiếu của người.
      ...[pointing(state as RoomState, isBot).map(([bot, target]) => `${who(bot)} → ${who(target)}`).join(', ')].filter(Boolean).map((list) => tr('Máy chỉ tay: {0}.', list)),
    ].filter(Boolean).join(' ');
    return (
      <Choose key="vote" state={state} title={tr('Cả làng chỉ tay')}
        hint={tr('Đếm 3, 2, 1 rồi chạm vào người bị chỉ nhiều nhất. {0}', extra)}
        confirm={tr('Loại khỏi làng')} onConfirm={(seat) => moves.vote!(seat)} other={other} />
    );
  }
  if (phase === 'dusk') {
    return (
      <Ring state={state}>
        <h2>{tr('Làng đã quyết')}</h2>
        <News state={state} when={tr('Chiều nay')} />
        <button className="ms-button gold" onClick={() => moves.sleep!()}>{tr('Sang đêm')}</button>
      </Ring>
    );
  }
  return <End state={state} moves={moves} />;
}
