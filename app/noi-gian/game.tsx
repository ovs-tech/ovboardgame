'use client';
// Một máy thì chuyền tay (xem vai, bỏ phiếu, nộp lá đều kín); trong phòng mỗi người bấm trên máy mình.

import { createElement, useEffect, useState, type ReactNode } from 'react';
import { feedback, unlockAudio } from '../../lib/feedback';
import { who } from '../../lib/names';
import { NoiGian } from '../../lib/noi-gian/game';
import {
  failsNeeded, losses, MAX_REJECTS, MISSIONS, spyCount, teamSize, wins, type State,
} from '../../lib/noi-gian/rules';
import { Glyph } from '../card-art';
import { CardDocs, type CardDoc } from '../card-info';
import { GameLog } from '../log';
import { Shell, type Moves } from '../shell';

const PLAYERS = [5, 6, 7, 8, 9, 10];

const RULES = [
  'Phe: Một nhóm nhỏ là gián điệp và biết mặt nhau. Người còn lại là phe ta, không biết ai là ai. 5–6 người có 2 gián điệp, 7–9 người có 3, 10 người có 4.',
  'Lập đội: Đội trưởng chọn đủ số người cho phi vụ, cả bàn bàn luận.',
  'Bỏ phiếu: Ai cũng bỏ kín Đồng ý hoặc Phản đối rồi lật cùng lúc. Quá nửa đồng ý thì đội đi, hoà là bác.',
  'Bị bác: Quyền đội trưởng chuyền sang người kế. Năm đội bị bác liên tiếp thì gián điệp thắng ngay.',
  'Phi vụ: Người trong đội nộp kín một lá. Phe ta chỉ được Thành công, gián điệp được chọn Thành công hoặc Phá.',
  'Kết quả: Chỉ biết có mấy lá Phá, không biết của ai. Một lá Phá là hỏng; từ 7 người, phi vụ thứ tư cần hai lá.',
  'Thắng: Phe nào được 3 trong 5 phi vụ trước thì thắng.',
];

const DOCS: CardDoc[] = [
  { name: 'Phe ta', note: 'Không biết ai cùng phe. Đi phi vụ chỉ được nộp Thành công.', icon: createElement(Glyph, { n: 'khien' }), color: '#cfe4ea', group: 'Vai' },
  { name: 'Gián điệp', note: 'Biết mặt đồng bọn. Đi phi vụ được chọn Phá, hoặc nộp Thành công để giấu mình.', icon: createElement(Glyph, { n: 'kiem' }), color: '#f3cfc8', group: 'Vai' },
];

/** Máy chung: chỉ đúng người được gọi tên mới bấm vào xem. */
function Gate({ seat, children }: { seat: number; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  if (open) return <>{children}</>;
  return (
    <div className="ng-private">
      <h2>Đưa máy cho {who(seat)}</h2>
      <button className="big small primary" onClick={() => { unlockAudio(); setOpen(true); }}>Tôi là {who(seat)}</button>
    </div>
  );
}

/** Giữ nút mới thấy vai, buông tay là úp. */
function Secret({ state, seat, onSeen }: { state: State; seat: number; onSeen?: () => void }) {
  const [held, setHeld] = useState(false);
  const [looked, setLooked] = useState(false);
  const show = () => { unlockAudio(); setHeld(true); setLooked(true); };
  const hide = () => setHeld(false);
  const spy = state.roles[seat] === 'gian';
  const mates = state.roles.flatMap((r, p) => (r === 'gian' && p !== seat ? [who(p)] : []));
  return (
    <div className="ng-private">
      <div className="ng-role" aria-live="polite">
        {held ? (
          <>
            <Glyph n={spy ? 'kiem' : 'khien'} />
            <strong>{spy ? 'Gián điệp' : 'Phe ta'}</strong>
            <span>{spy ? `Đồng bọn: ${mates.join(', ')}` : 'Bạn không biết ai cùng phe.'}</span>
          </>
        ) : <strong>Vai đang úp</strong>}
      </div>
      <button className="outline-btn" onPointerDown={show} onPointerUp={hide} onPointerLeave={hide} onPointerCancel={hide}
        onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') show(); }} onKeyUp={hide} onBlur={hide}
        onContextMenu={(e) => e.preventDefault()}>
        Giữ để xem vai
      </button>
      {onSeen && <button className="big small primary" disabled={!looked} onClick={onSeen}>Xong, úp lại</button>}
    </div>
  );
}

function Track({ state }: { state: State }) {
  const n = state.roles.length;
  return (
    <ol className="ng-track">
      {Array.from({ length: MISSIONS }, (_, i) => {
        const done = state.history[i];
        return (
          <li key={i} className={done ? (done.ok ? 'ok' : 'fail') : i === state.history.length && !state.over ? 'now' : ''}
            aria-label={`Phi vụ ${i + 1}: ${done ? (done.ok ? 'thành công' : 'hỏng') : `${teamSize(n, i)} người`}`}>
            <b>{done ? (done.ok ? '✓' : '✗') : teamSize(n, i)}</b>
            <small>{done?.fails ? `${done.fails} phá` : failsNeeded(n, i) > 1 ? 'cần 2 phá' : `phi vụ ${i + 1}`}</small>
          </li>
        );
      })}
    </ol>
  );
}

/** Tin mới nhất của ván, ghi vào nhật ký. */
function news({ lastVote, history, phase, over }: State): string {
  const mission = history.at(-1);
  if (lastVote && (phase === 'lam' || !lastVote.passed)) {
    const yes = lastVote.yes.filter(Boolean).length;
    return `Phi vụ ${history.length + 1}, đội của ${who(lastVote.leader)} (${lastVote.team.map(who).join(', ')}): ${yes}/${lastVote.yes.length} đồng ý, ${lastVote.passed ? 'được đi' : 'bị bác'}.`;
  }
  if (mission && (lastVote || over)) {
    return `Phi vụ ${history.length} ${mission.ok ? 'thành công' : 'hỏng'}${mission.fails ? `, có ${mission.fails} lá Phá` : ''}.`;
  }
  return '';
}

/** `seat` null: một máy chuyền tay. */
function Round({ state, moves, rematch, seat }: { state: State; moves: Moves; rematch: () => void; seat: number | null }) {
  const { phase, over, turn, team, votes, cards, ready, roles, lastVote, history, rejects, winner } = state;
  const n = roles.length;
  const size = teamSize(n, Math.min(history.length, MISSIONS - 1));
  const leads = !over && phase === 'chon' && (seat === null || seat === turn);
  const line = news(state);
  useEffect(() => { feedback(over ? 'win' : 'step'); }, [phase, history.length, rejects, over]);

  // Ai đang phải làm việc riêng: trong phòng là chính máy này, máy chung thì lần lượt từng người.
  const todo = (p: number) => (phase === 'xem' ? !ready[p] : phase === 'bau' ? votes[p] === null : phase === 'lam' && team.includes(p) && cards[p] === null);
  const first = roles.findIndex((_, p) => todo(p));
  const actor = over ? -1 : seat === null ? first : todo(seat) ? seat : -1;

  const act = () => {
    if (phase === 'xem') return <Secret state={state} seat={actor} onSeen={() => moves.ready!(actor)} />;
    if (phase === 'bau') {
      return (
        <div className="ng-private">
          <p className="status">{who(actor)}: cho đội này đi?</p>
          <div className="row">
            <button className="big small ng-yes" onClick={() => moves.vote!(actor, true)}>Đồng ý</button>
            <button className="big small ng-no" onClick={() => moves.vote!(actor, false)}>Phản đối</button>
          </div>
        </div>
      );
    }
    return (
      <div className="ng-private">
        <p className="status">{who(actor)}: nộp lá kín</p>
        <div className="row">
          <button className="big small ng-yes" onClick={() => moves.play!(actor, true)}>Thành công</button>
          <button className="big small ng-no" disabled={roles[actor] !== 'gian'} onClick={() => moves.play!(actor, false)}>Phá</button>
        </div>
        {roles[actor] !== 'gian' && <p className="hint">Phe ta chỉ được nộp Thành công.</p>}
      </div>
    );
  };

  const status = over ? (winner === 'ta' ? 'Phe ta thắng!' : 'Gián điệp thắng!')
    : phase === 'xem' ? `Xem vai · ${spyCount(n)} gián điệp trong ${n} người`
    : phase === 'chon' ? `${who(turn)} chọn ${size} người (${team.length}/${size})`
    : phase === 'bau' ? `Bỏ phiếu cho đội của ${who(turn)}`
    : 'Đội đang đi phi vụ';

  return (
    <div className="ng">
      <GameLog lines={[line]} />
      <Track state={state} />
      <p className="status">{status}</p>
      <p className="ng-sub">Thành công {wins(state)} · Hỏng {losses(state)} · Đội bị bác liên tiếp {rejects}/{MAX_REJECTS}</p>
      <div className="ng-players">
        {roles.map((role, p) => {
          const said = lastVote && phase !== 'bau' ? lastVote.yes[p] : undefined;
          return (
            <button key={p} className={`ng-player${over && role === 'gian' ? ' ng-spy' : ''}`} aria-pressed={team.includes(p)}
              disabled={!leads} onClick={() => moves.pick!(p)}>
              <b>{who(p)}{p === seat ? ' (bạn)' : ''}</b>
              <small>
                {over ? (role === 'gian' ? 'Gián điệp' : 'Phe ta')
                  : [p === turn && phase !== 'xem' ? 'đội trưởng' : '', team.includes(p) ? 'trong đội' : ''].filter(Boolean).join(' · ') || ' '}
              </small>
              {said !== undefined && !over && <i className={said ? 'ng-yes' : 'ng-no'}>{said ? 'đồng ý' : 'phản đối'}</i>}
              {phase === 'bau' && votes[p] !== null && <i>đã bỏ</i>}
            </button>
          );
        })}
      </div>
      {leads && <button className="big small primary" disabled={team.length !== size} onClick={() => moves.propose!()}>Đề nghị đội này</button>}
      {actor >= 0 && (seat === null ? <Gate key={`${phase}-${actor}`} seat={actor}>{act()}</Gate> : <div key={phase}>{act()}</div>)}
      {seat !== null && !over && phase !== 'xem' && <Secret state={state} seat={seat} />}
      {seat !== null && !over && actor < 0 && phase !== 'chon' && <p className="hint">Chờ người khác…</p>}
      {over && <button className="big small" onClick={rematch}>Ván mới</button>}
    </div>
  );
}

export function Game() {
  return (
    <CardDocs.Provider value={DOCS}>
      <Shell game={NoiGian} players={PLAYERS} rules={RULES} rooms>
        {(state, moves, rematch, _, seat) => <Round state={state} moves={moves} rematch={rematch} seat={seat} />}
      </Shell>
    </CardDocs.Provider>
  );
}
