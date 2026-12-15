'use client';
// Ma sói mỗi người một máy: máy chủ phòng làm quản trò (đọc lời gọi, chốt việc cả làng), máy nào cũng giữ vai của mình.
import { tr } from '../../lib/i18n';
import { Glyph } from '../card-art';
import { who } from '../../lib/names';
import { useEffect, useRef, useState } from 'react';
import { brain } from '../../lib/ma-soi/bot';
import { useBrain } from '../bot';
import { ROLES } from '../../lib/ma-soi/roles';
import type { RoomState, You } from '../../lib/ma-soi/room';
import type { Moves } from '../shell';
import { Deal } from './deal';
import { VillageReport } from './report';
import { Bots, Ring } from './ring';
import { useSay } from './say';
import { Setup } from './setup';
import { CALLS, Night } from './night';
import { News, Village, WINNERS } from './village';

const names = (seats: number[]) => seats.map((i) => `${who(i)}`).join(', ');

/** Vai và những gì mình biết, chỉ hiện khi giữ nút. */
function Secret({ state, you }: { state: RoomState; you: You }) {
  const [held, setHeld] = useState(false);
  const role = ROLES[state.roles[you.seat]!];
  const hide = () => setHeld(false);
  return (
    <div>
      {held && (
        <>
          <p className="ms-face"><Glyph n={state.roles[you.seat]!} /></p>
          <p><strong className="ms-gold">{role.name}</strong></p>
          <p>{role.hint}</p>
          {you.mates.length > 0 && <p className="ms-red">{tr('Bầy sói: {0}', names(you.mates))}</p>}
          {you.kin.length > 0 && <p>{tr('Người nhà: {0}', names(you.kin))}</p>}
          {you.lover !== null && <p>{tr('Bạn đang yêu {0}', who(you.lover))}</p>}
          {state.charmed[you.seat] && <p>{tr('Bạn đã bị thôi miên')}</p>}
        </>
      )}
      <button className="ms-button ms-hold" onPointerDown={() => setHeld(true)} onPointerUp={hide} onPointerLeave={hide} onPointerCancel={hide}
        onContextMenu={(e) => e.preventDefault()}>{tr('{0} · giữ để xem vai', who(you.seat))}</button>
    </div>
  );
}

/** Máy chủ phòng đọc lời gọi, và cho qua lượt không ai làm được sau một lúc như người thật. */
function Caller({ state, moves }: { state: RoomState; moves: Moves }) {
  const step = state.steps[0]!;
  useSay(CALLS[step][0]);
  const skip = useRef(moves.skipIdle!);
  useEffect(() => { skip.current = moves.skipIdle!; });
  const idle = state.you!.idle;
  useEffect(() => {
    if (!idle) return;
    const timer = setTimeout(() => skip.current(), 4000 + Math.random() * 4000);
    return () => clearTimeout(timer);
  }, [idle, state.night, state.steps.length]);
  return null;
}

function Wait({ state, title, hint }: { state: RoomState; title: string; hint: string }) {
  return (
    <Ring state={state}>
      <h2>{title}</h2>
      <p>{hint}</p>
    </Ring>
  );
}

export function RoomTable({ isBot, ...props }: { state: RoomState; moves: Moves; seat: number; isBot: (seat: number) => boolean }) {
  return <Bots.Provider value={isBot}><Table {...props} isBot={isBot} /></Bots.Provider>;
}

function Table({ state, moves, seat, isBot }: { state: RoomState; moves: Moves; seat: number; isBot: (seat: number) => boolean }) {
  const { phase, you } = state;
  // Chỉ máy chủ phòng có ghế máy: các máy khách luôn trả về "không phải máy".
  useBrain(brain, state, moves, isBot, false, undefined, phase === 'night' ? [4000, 8000] : undefined);
  const host = seat === 0;
  const [report, setReport] = useState(true);
  useEffect(() => { if (phase !== 'end') setReport(true); }, [phase]);

  if (phase === 'setup' || !you) {
    return <div className="ms">{host ? <Setup state={state} moves={moves} /> : <h2>{tr('Chờ máy chủ phòng chọn vai…')}</h2>}</div>;
  }
  if (phase === 'deal') {
    const done = (state as RoomState & { ready?: number[] }).ready?.includes(seat);
    return (
      <>
        <div className="ms-bg" />
        <div className="ms">
          {done
            ? <><h2>{tr('Chờ cả làng xem vai')}</h2><p>{tr('Đã xem {0}/{1}', state.viewing, state.players)}</p><Secret state={state} you={you} /></>
            : <Deal state={state} moves={moves} seat={seat} />}
        </div>
      </>
    );
  }

  let table;
  if (phase === 'night') {
    const mine = { act: (args: unknown) => moves.act!(seat, args), probe: (target: unknown) => moves.probe!(seat, target) };
    table = (
      <>
        {host && <Caller state={state} moves={moves} />}
        {you.acting
          ? <Night key={`${state.night}-${state.steps.length}`} state={state} moves={mine} you={you} />
          : <Wait state={state} title={CALLS[state.steps[0]!][0]} hint={tr('Đêm thứ {0}. Nhắm mắt, nghe gọi tên vai mình thì nhìn máy.', state.night)} />}
      </>
    );
  } else if (phase === 'shoot') {
    table = state.shooters[0] === seat
      ? <Village state={state} moves={moves} />
      : <Wait state={state} title={tr('Thợ săn nổ súng')} hint={tr('Chờ {0} chọn trên máy của mình.', who(state.shooters[0]!))} />;
  } else if (phase === 'end') {
    table = host ? <Village state={state} moves={moves} /> : (
      <>
        <Ring state={state}>
          <h2 className={state.winner === 'village' ? 'ms-gold' : 'ms-red'}>{WINNERS[state.winner!]}</h2>
          <button className="ms-button" onClick={() => setReport(true)}>{tr('Xem biên bản')}</button>
        </Ring>
        {report && <VillageReport state={state} title={WINNERS[state.winner!]} onClose={() => setReport(false)} />}
      </>
    );
  } else if (host) {
    table = <Village state={state} moves={moves} />;
  } else if (phase === 'day' || phase === 'dusk') {
    table = (
      <Ring state={state}>
        <h2>{phase === 'day' ? tr('Trời sáng rồi') : tr('Làng đã quyết')}</h2>
        <News state={state} when={phase === 'day' ? tr('Đêm qua') : tr('Chiều nay')} quiet />
      </Ring>
    );
  } else {
    table = <Wait state={state} title={phase === 'vote' ? tr('Cả làng chỉ tay') : tr('Chọn trưởng làng')} hint={tr('Máy chủ phòng bấm kết quả.')} />;
  }

  return (
    <>
      <div className={`ms-bg ${phase}`} />
      <div className="ms">
        {table}
        {phase !== 'end' && <Secret state={state} you={you} />}
      </div>
    </>
  );
}
