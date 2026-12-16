'use client';
// Một máy thì chuyền tay (xem vai, bỏ phiếu, nộp lá đều kín); trong phòng mỗi người bấm trên máy mình.

import { tr } from '../../lib/i18n';
import { createElement, useEffect, useState, type ReactNode } from 'react';
import { feedback, unlockAudio } from '../../lib/feedback';
import { who } from '../../lib/names';
import { brain } from '../../lib/noi-gian/bot';
import { NoiGian } from '../../lib/noi-gian/game';
import {
  failsNeeded, losses, MAX_REJECTS, MISSIONS, spyCount, teamSize, wins, type State,
} from '../../lib/noi-gian/rules';
import { Glyph } from '../card-art';
import { CardDocs, type CardDoc } from '../card-info';
import { useBrain } from '../bot';
import { GameLog } from '../log';
import { Face } from '../peek';
import { Shell, type Moves } from '../shell';

const PLAYERS = [5, 6, 7, 8, 9, 10];

const RULES = [
  tr('Phe: Một nhóm nhỏ là gián điệp và biết mặt nhau. Người còn lại là phe ta, không biết ai là ai. 5–6 người có 2 gián điệp, 7–9 người có 3, 10 người có 4.'),
  tr('Lập đội: Đội trưởng chọn đủ số người cho phi vụ, cả bàn bàn luận.'),
  tr('Bỏ phiếu: Ai cũng bỏ kín Đồng ý hoặc Phản đối rồi lật cùng lúc. Quá nửa đồng ý thì đội đi, hoà là bác.'),
  tr('Bị bác: Quyền đội trưởng chuyền sang người kế. Năm đội bị bác liên tiếp thì gián điệp thắng ngay.'),
  tr('Phi vụ: Người trong đội nộp kín một lá. Phe ta chỉ được Thành công, gián điệp được chọn Thành công hoặc Phá.'),
  tr('Kết quả: Chỉ biết có mấy lá Phá, không biết của ai. Một lá Phá là hỏng; từ 7 người, phi vụ thứ tư cần hai lá.'),
  tr('Thắng: Phe nào được 3 trong 5 phi vụ trước thì thắng.'),
];

const doc = (name: string, group: string, n: 'mattron' | 'matgian' | 'xongviec' | 'phahoai', color: string, note: string): CardDoc =>
  ({ name, group, note, color, icon: createElement(Glyph, { n }) });
const DOCS = [
  doc(tr('Phe ta'), tr('Vai'), 'mattron', '#cfe4ea', tr('Không biết ai cùng phe. Đi phi vụ chỉ được nộp Thành công.')),
  doc(tr('Gián điệp'), tr('Vai'), 'matgian', '#f3cfc8', tr('Biết mặt đồng bọn. Đi phi vụ được chọn Phá, hoặc nộp Thành công để giấu mình.')),
  doc(tr('Thành công'), tr('Lá phi vụ'), 'xongviec', '#cfe5d2', tr('Ai trong đội cũng nộp được. Đủ lá Thành công thì phi vụ xong.')),
  doc(tr('Phá'), tr('Lá phi vụ'), 'phahoai', '#f6dfae', tr('Chỉ gián điệp nộp được. Một lá là hỏng phi vụ; từ 7 người, phi vụ thứ tư cần hai lá.')),
];
const [, , SUCCESS, SABOTAGE] = DOCS;

/** Máy chung: chỉ đúng người được gọi tên mới bấm vào xem. */
function Gate({ seat, children }: { seat: number; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  if (open) return <>{children}</>;
  return (
    <div className="ng-private">
      <h2>{tr('Đưa máy cho {0}', who(seat))}</h2>
      <button className="big small primary" onClick={() => { unlockAudio(); setOpen(true); }}>{tr('Tôi là {0}', who(seat))}</button>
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
      <div className={`ng-role${held ? (spy ? ' ng-spy' : ' ng-loyal') : ' ng-back'}`} aria-live="polite">
        {held ? (
          <>
            <Glyph n={spy ? 'matgian' : 'mattron'} />
            <strong>{spy ? tr('Gián điệp') : tr('Phe ta')}</strong>
            <span>{spy ? tr('Đồng bọn: {0}', mates.join(', ')) : tr('Bạn không biết ai cùng phe.')}</span>
          </>
        ) : <strong>{tr('Vai đang úp')}</strong>}
      </div>
      <button className="outline-btn" onPointerDown={show} onPointerUp={hide} onPointerLeave={hide} onPointerCancel={hide}
        onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') show(); }} onKeyUp={hide} onBlur={hide}
        onContextMenu={(e) => e.preventDefault()}>{tr('Giữ để xem vai')}</button>
      {onSeen && <button className="big small primary" disabled={!looked} onClick={onSeen}>{tr('Xong, úp lại')}</button>}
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
            aria-label={tr('Phi vụ {0}: {1}', i + 1, done ? (done.ok ? tr('thành công') : tr('hỏng')) : tr('{0} người', teamSize(n, i)))}>
            <b>{done ? <Glyph n={done.ok ? 'thuan' : 'chong'} /> : teamSize(n, i)}</b>
            <small>{done?.fails ? tr('{0} phá', done.fails) : failsNeeded(n, i) > 1 ? tr('cần 2 phá') : tr('phi vụ {0}', i + 1)}</small>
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
    return tr('Phi vụ {0}, đội của {1} ({2}): {3}/{4} đồng ý, {5}.', history.length + 1, who(lastVote.leader), lastVote.team.map(who).join(', '), yes, lastVote.yes.length, lastVote.passed ? tr('được đi') : tr('bị bác'));
  }
  if (mission && (lastVote || over)) {
    return tr('Phi vụ {0} {1}{2}.', history.length, mission.ok ? tr('thành công') : tr('hỏng'), mission.fails ? tr(', có {0} lá Phá', mission.fails) : '');
  }
  return '';
}

/** `seat` null: một máy chuyền tay. */
function Round({ state, moves, rematch, seat, isBot }: { state: State; moves: Moves; rematch: () => void; seat: number | null; isBot: (seat: number) => boolean }) {
  const { phase, over, turn, team, votes, cards, ready, roles, lastVote, history, rejects, winner } = state;
  const n = roles.length;
  const size = teamSize(n, Math.min(history.length, MISSIONS - 1));
  const leads = !over && phase === 'chon' && (seat === null ? !isBot(turn) : seat === turn);
  useBrain(brain, state, moves, isBot);
  const line = news(state);
  useEffect(() => { feedback(over ? 'win' : 'step'); }, [phase, history.length, rejects, over]);

  // Ai đang phải làm việc riêng: trong phòng là chính máy này, máy chung thì lần lượt từng người.
  const todo = (p: number) => (phase === 'xem' ? !ready[p] : phase === 'bau' ? votes[p] === null : phase === 'lam' && team.includes(p) && cards[p] === null);
  const first = roles.findIndex((_, p) => todo(p) && !isBot(p));
  const actor = over ? -1 : seat === null ? first : todo(seat) ? seat : -1;

  const act = () => {
    if (phase === 'xem') return <Secret state={state} seat={actor} onSeen={() => moves.ready!(actor)} />;
    if (phase === 'bau') {
      return (
        <div className="ng-private">
          <p className="status">{tr('{0}: cho đội này đi?', who(actor))}</p>
          <div className="ng-hand">
            <Face icon={<Glyph n="thuan" />} title={tr('Đồng ý')} color="#cfe5d2" onClick={() => moves.vote!(actor, true)} />
            <Face icon={<Glyph n="chong" />} title={tr('Phản đối')} color="#f3cfc8" onClick={() => moves.vote!(actor, false)} />
          </div>
        </div>
      );
    }
    return (
      <div className="ng-private">
        <p className="status">{tr('{0}: nộp lá kín', who(actor))}</p>
        <div className="ng-hand">
          <Face icon={SUCCESS!.icon} title={tr('Thành công')} color={SUCCESS!.color} info={SUCCESS} onClick={() => moves.play!(actor, true)} />
          <Face icon={SABOTAGE!.icon} title={tr('Phá')} color={SABOTAGE!.color} info={SABOTAGE}
            onClick={roles[actor] === 'gian' ? () => moves.play!(actor, false) : undefined} />
        </div>
        {roles[actor] !== 'gian' && <p className="hint">{tr('Phe ta chỉ được nộp Thành công.')}</p>}
      </div>
    );
  };

  const status = over ? (winner === 'ta' ? tr('Phe ta thắng!') : tr('Gián điệp thắng!'))
    : phase === 'xem' ? tr('Xem vai · {0} gián điệp trong {1} người', spyCount(n), n)
    : phase === 'chon' ? tr('{0} chọn {1} người ({2}/{3})', who(turn), size, team.length, size)
    : phase === 'bau' ? tr('Bỏ phiếu cho đội của {0}', who(turn))
    : tr('Đội đang đi phi vụ');

  return (
    <div className="ng">
      <GameLog lines={[line]} />
      <Track state={state} />
      <p className="status">{status}</p>
      <p className="ng-sub">{tr('Thành công {0} · Hỏng {1} · Đội bị bác liên tiếp {2}/{3}', wins(state), losses(state), rejects, MAX_REJECTS)}</p>
      <div className="ng-players">
        {roles.map((role, p) => {
          const said = lastVote && phase !== 'bau' ? lastVote.yes[p] : undefined;
          return (
            <button key={p} className={`ng-player${over && role === 'gian' ? ' ng-spy' : ''}`} aria-pressed={team.includes(p)}
              disabled={!leads} onClick={() => moves.pick!(p)}>
              {over && <Glyph n={role === 'gian' ? 'matgian' : 'mattron'} />}
              {!over && p === turn && phase !== 'xem' && <Glyph n="crown" />}
              <b>{who(p)}{p === seat ? tr(' (bạn)') : isBot(p) ? tr(' (máy)') : ''}</b>
              <small>
                {over ? (role === 'gian' ? tr('Gián điệp') : tr('Phe ta'))
                  : [p === turn && phase !== 'xem' ? tr('đội trưởng') : '', team.includes(p) ? tr('trong đội') : ''].filter(Boolean).join(' · ') || ' '}
              </small>
              {said !== undefined && !over && <i className={said ? 'ng-yes' : 'ng-no'}>{said ? tr('đồng ý') : tr('phản đối')}</i>}
              {phase === 'bau' && votes[p] !== null && <i>{tr('đã bỏ')}</i>}
            </button>
          );
        })}
      </div>
      {leads && <button className="big small primary" disabled={team.length !== size} onClick={() => moves.propose!()}>{tr('Đề nghị đội này')}</button>}
      {actor >= 0 && (seat === null ? <Gate key={`${phase}-${actor}`} seat={actor}>{act()}</Gate> : <div key={phase}>{act()}</div>)}
      {seat !== null && !over && phase !== 'xem' && <Secret state={state} seat={seat} />}
      {seat !== null && !over && actor < 0 && phase !== 'chon' && <p className="hint">{tr('Chờ người khác…')}</p>}
      {over && <button className="big small" onClick={rematch}>{tr('Ván mới')}</button>}
    </div>
  );
}

export function Game() {
  return (
    <CardDocs.Provider value={DOCS}>
      <Shell game={NoiGian} players={PLAYERS} rules={RULES} rooms>
        {(state, moves, rematch, isBot, seat) => <Round state={state} moves={moves} rematch={rematch} seat={seat} isBot={isBot} />}
      </Shell>
    </CardDocs.Provider>
  );
}
