'use client';
// Biên bản làng sau khi ván ma sói kết thúc.
import { who } from '../../lib/names';
import Link from 'next/link';
import { useState } from 'react';
import { chronicle } from '../../lib/ma-soi/report';
import type { State } from '../../lib/ma-soi/rules';
import { appUrl, Paper, Qr, SendButton } from '../report';

export function VillageReport({ state, title, onAgain, onRoles, onClose }: {
  state: State;
  title: string;
  onAgain?: () => void; // trong phòng chỉ máy chủ phòng mở ván mới
  onRoles?: () => void;
  onClose: () => void;
}) {
  const [actor, setActor] = useState(''); // máy không chấm được diễn xuất, để làng tự bầu
  const nights = chronicle(state.log ?? []);
  const url = appUrl('/ma-soi/');
  const text = [
    `Ma sói: ${title}!`,
    ...nights.map((n) => `Đêm ${n.night}: ${n.lines.join(' ')}`),
    ...(actor ? [`Diễn sâu nhất: ${actor}`] : []),
  ].join('\n');
  return (
    <Paper label="Biên bản làng" back="Xem vai cả làng" onBack={onClose}>
      <div className="report-head">
        <p>Biên bản làng · Ma sói</p>
        <h2>{title}</h2>
      </div>
      <dl className="chronicle">
        {nights.map((n) => (
          <div key={n.night}><dt>Đêm {n.night}</dt><dd>{n.lines.map((l, i) => <p key={i}>{l}</p>)}</dd></div>
        ))}
      </dl>
      <div className="report-body">
        <div className="report-col">
          <label className="actor">
            Diễn sâu nhất:
            <select value={actor} onChange={(e) => setActor(e.target.value)}>
              <option value="">Làng bầu…</option>
              {Array.from({ length: state.players }, (_, i) => <option key={i}>{who(i)}</option>)}
            </select>
          </label>
          <SendButton label="Gửi vào nhóm chat" text={text} url={url} />
        </div>
        <Qr url={url} caption="Rủ làng khác chơi" />
      </div>
      <div className="report-actions">
        {onAgain && <button className="primary-btn" autoFocus onClick={onAgain}>Chơi lại</button>}
        {onRoles && <button className="gold-btn" onClick={onRoles}>Đổi vai</button>}
        <Link href="/" className="gold-btn">Cất hộp</Link>
      </div>
    </Paper>
  );
}
