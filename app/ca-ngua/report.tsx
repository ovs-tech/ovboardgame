'use client';
// Cao trào khi đá ngựa và biên bản cuối ván.
import { tr } from '../../lib/i18n';
import { useEffect, useRef, useState } from 'react';
import { awards } from '../../lib/ca-ngua/report';
import type { State, Stats } from '../../lib/ca-ngua/rules';
import { appUrl, Paper, Qr, SendButton } from '../report';
import { ResultCards } from '../result-card';
import { PutAway, ScoreButton } from '../session-report';
import { colorName, COLORS } from './board';

/** Cú đá vừa diễn xong trên bàn, hoặc null. Tự đóng sau vài giây để không phải chạm thêm. */
export function useKick(stats: Stats | undefined, ready: boolean) {
  const total = ready ? (stats?.kicks.reduce((a, b) => a + b, 0) ?? 0) : undefined;
  const seen = useRef<number>(undefined);
  const [kick, setKick] = useState<Stats['last']>(null);
  const [replay, setReplay] = useState(0);
  useEffect(() => {
    if (total === undefined) return;
    // Lần đầu (mở ván, tải lại trang) chỉ ghi số; đi lại thì số giảm, không diễn.
    if (seen.current !== undefined && total > seen.current) setKick(stats!.last);
    seen.current = total;
  }, [total]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!kick) return;
    const timer = setTimeout(() => setKick(null), 4000);
    return () => clearTimeout(timer);
  }, [kick, replay]);
  return {
    kick, replay,
    again: () => setReplay((n) => n + 1),
    close: () => setKick(null),
    /** Ván mới: đếm lại từ đầu. */
    reset: () => { seen.current = undefined; setKick(null); },
  };
}

export function KickSplash({ kick, replay, again, close, players }: ReturnType<typeof useKick> & { players: readonly number[] }) {
  if (!kick) return null;
  return (
    <div className="splash" role="dialog" aria-label={tr('Đá ngựa')}>
      {/* key đổi thì hoạt ảnh chạy lại. */}
      <div className="splash-shot" key={replay} aria-live="assertive">
        <strong>{tr('ĐÁ!')}</strong>
        <span>{tr('{0} tiễn {1} về chuồng', colorName(players, kick.by), colorName(players, kick.victim))}</span>
      </div>
      <div className="splash-actions">
        <button className="outline-btn" onClick={again}>{tr('Xem lại')}</button>
        <button className="gold-btn" autoFocus onClick={close}>{tr('Chơi tiếp')}</button>
      </div>
    </div>
  );
}

export function GameReport({ state, onRematch, onClose }: { state: State; onRematch?: () => void; onClose: () => void }) {
  const winner = colorName(state.players, state.winner!);
  const rows = awards(state);
  const url = appUrl();
  const text = [tr('Cờ cá ngựa: {0} thắng!', winner), ...rows.map((r) => `${r.title} — ${colorName(state.players, r.color)}`)].join('\n');
  return (
    <Paper label={tr('Biên bản ván')} back={tr('Xem bàn cờ')} onBack={onClose}>
      <div className="report-head">
        <p>{tr('Biên bản ván · Cờ cá ngựa')}</p>
        <h2 style={{ color: COLORS[state.winner!] }}>{tr('{0} thắng!', winner)}</h2>
      </div>
      <ResultCards game={tr('Cờ cá ngựa')} names={{
        won: [winner],
        lost: state.players.filter((c) => c !== state.winner).map((c) => colorName(state.players, c)),
      }} extra={<>
        <SendButton label={tr('Gửi vào nhóm chat')} text={text} url={url} />
        <Qr url={url} caption={tr('Quét để mang tủ game này về')} />
      </>} />
      <div className="report-body">
        <ul className="awards">
          {rows.map((r) => (
            <li key={r.title}>
              <span style={{ background: COLORS[r.color] }} />
              <strong>{r.title}</strong>
              <b>{colorName(state.players, r.color)}</b>
            </li>
          ))}
        </ul>
      </div>
      <div className="report-actions">
        {onRematch && <button className="primary-btn" autoFocus onClick={onRematch}>{tr('Chơi tiếp')}</button>}
        <ScoreButton />
        <PutAway className="gold-btn">{tr('Cất hộp')}</PutAway>
      </div>
    </Paper>
  );
}
