'use client';
// Lượt chơi nhiều ván: bảng điểm khi chơi tiếp, biên bản lượt chơi khi cất hộp.
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createContext, useContext, useState, useSyncExternalStore, type ReactNode } from 'react';
import { t, tr } from '../lib/i18n';
import { clearRounds, ends, readRounds, standings, teamWins, watchRounds, type Round } from '../lib/result/session';
import { Popup } from './popup';
import { appUrl, SendButton } from './report';
import { ResultCards } from './result-card';

export interface Luot {
  slug: string;
  /** Rỗng là bàn chơi một máy, còn lại là mã phòng. */
  table: string;
  title: string;
}

export const LuotContext = createContext<Luot | null>(null);

const empty: Round[] = [];
function useRounds(luot: Luot | null) {
  return useSyncExternalStore(watchRounds, () => (luot ? readRounds(luot.slug, luot.table) : empty), () => empty);
}

const roundLine = (r: Round) => {
  if (r.team) return tr('{0} thắng!', r.team);
  if (r.winners.length) return tr('{0} thắng!', r.winners.map((p) => r.names[p] || tr('Người {0}', p + 1)).join(', '));
  return r.lost ? tr('Cả đội thua') : tr('Hoà!');
};

function Scores({ slug, rounds }: { slug: string; rounds: Round[] }) {
  const rows = standings(slug, rounds);
  const teams = teamWins(rounds);
  const scored = rows.some((r) => r.points !== null);
  return (
    <>
      {rows.length > 0 && (
        <table className="score-table">
          <thead><tr><th scope="col">{tr('Người chơi')}</th><th scope="col">{tr('Ván thắng')}</th>{scored && <th scope="col">{tr('Điểm')}</th>}</tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.seat}><th scope="row">{r.name || tr('Người {0}', r.seat + 1)}</th><td>{r.wins}</td>{scored && <td>{r.points}</td>}</tr>
            ))}
          </tbody>
        </table>
      )}
      {teams.length > 0 && <p className="team-wins">{teams.map(([team, n]) => tr('{0}: {1} ván', team, n)).join(' · ')}</p>}
    </>
  );
}

/** Nút mở bảng điểm, hiện từ ván thứ hai. */
export function ScoreButton() {
  const luot = useContext(LuotContext);
  const rounds = useRounds(luot);
  const [open, setOpen] = useState(false);
  if (!luot || rounds.length < 2) return null;
  return (
    <>
      <button className="gold-btn" onClick={() => setOpen(true)}>{tr('Bảng điểm · {0} ván', rounds.length)}</button>
      {open && (
        <Popup label={tr('Bảng điểm')} onClose={() => setOpen(false)}>
          <h2>{tr('Bảng điểm · {0} ván', rounds.length)}</h2>
          <Scores slug={luot.slug} rounds={rounds} />
          <button className="primary-btn" autoFocus onClick={() => setOpen(false)}>{tr('Đóng')}</button>
        </Popup>
      )}
    </>
  );
}

function SessionSheet({ luot, rounds, onDone, onStay }: { luot: Luot; rounds: Round[]; onDone: () => void; onStay: () => void }) {
  const names = ends(luot.slug, rounds);
  const title = names.won.length ? tr('{0} dẫn đầu!', names.won.join(', ')) : tr('Cả lượt hoà nhau');
  const rows = standings(luot.slug, rounds);
  const url = appUrl(`/${luot.slug}/`);
  const text = [
    tr('{0}: {1} ({2} ván)', luot.title, title, rounds.length),
    ...rows.map((r) => [r.name || tr('Người {0}', r.seat + 1), tr('{0} ván thắng', r.wins), r.points !== null && tr('{0} điểm', r.points)].filter(Boolean).join(' · ')),
    ...teamWins(rounds).map(([team, n]) => tr('{0}: {1} ván', team, n)),
  ].join('\n');
  return (
    <Popup label={tr('Biên bản lượt chơi')} onClose={onStay}>
      <div className="report-head">
        <p>{tr('Biên bản lượt chơi · {0}', luot.title)}</p>
        <h2>{title}</h2>
      </div>
      <ResultCards game={tr('{0} · {1} ván', luot.title, rounds.length)} names={names}
        extra={<SendButton label={tr('Gửi vào nhóm chat')} text={text} url={url} />} />
      <Scores slug={luot.slug} rounds={rounds} />
      <details className="round-list">
        <summary>{tr('Từng ván')}</summary>
        <ol>{rounds.map((r, i) => <li key={i}>{roundLine(r)}</li>)}</ol>
      </details>
      <div className="report-actions">
        <button className="primary-btn" autoFocus onClick={onDone}>{tr('Cất hộp')}</button>
        <button className="gold-btn" onClick={onStay}>{tr('Chơi tiếp')}</button>
      </div>
    </Popup>
  );
}

/**
 * Rời bàn: đã chơi từ hai ván thì xem biên bản lượt chơi trước, cất hẳn mới xoá sổ.
 * `own` cho chỗ đứng ngoài `LuotContext`.
 */
export function useLeaveTable(own?: Luot): { ask: (leave: () => void) => boolean; sheet: ReactNode } {
  const shared = useContext(LuotContext);
  const luot = own ?? shared;
  const rounds = useRounds(luot);
  const [leave, setLeave] = useState<(() => void) | null>(null);
  return {
    /** Trả về true khi còn giữ lại để xem biên bản. */
    ask(run) {
      if (!luot || rounds.length < 2) {
        if (luot) clearRounds(luot.slug, luot.table);
        run();
        return false;
      }
      setLeave(() => run);
      return true;
    },
    sheet: leave && luot && rounds.length > 0 && (
      <SessionSheet luot={luot} rounds={rounds} onStay={() => setLeave(null)}
        onDone={() => { setLeave(null); clearRounds(luot.slug, luot.table); leave(); }} />
    ),
  };
}

/**
 * Cất hộp giữa ván: một dòng hai nút, giữ ván (không hỏi) hoặc bỏ ván (bấm hai lần).
 * Nằm trong menu nên khỏi mở thêm một lớp nữa.
 */
export function PutAwayChoice({ onDrop }: { onDrop: () => void }) {
  const router = useRouter();
  const table = useLeaveTable();
  const [sure, setSure] = useState(false);
  return (
    <div className="put-row">
      <PutAway className="pause-item" keep>📦 {t('pause.put')}<small>{t('pause.kept')}</small></PutAway>
      <button className="pause-item" onBlur={() => setSure(false)}
        onClick={() => (sure ? table.ask(() => { onDrop(); router.push('/'); }) : setSure(true))}>
        {sure ? `⚠️ ${t('matches.sure')}` : `🗑 ${t('matches.drop')}`}
      </button>
      {table.sheet}
    </div>
  );
}

/** Liên kết "Cất hộp" về kệ. Ván còn dở thì `keep`: cất hộp vẫn giữ ván và sổ điểm, khỏi hỏi. */
export function PutAway({ className, keep, children }: { className: string; keep?: boolean; children: ReactNode }) {
  const router = useRouter();
  const table = useLeaveTable();
  return (
    <>
      <Link href="/" className={className} onClick={(e) => {
        if (keep || e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        table.ask(() => router.push('/'));
      }}>{children}</Link>
      {table.sheet}
    </>
  );
}
