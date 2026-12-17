'use client';
// Biên bản làng sau khi ván ma sói kết thúc.
import { tr } from '../../lib/i18n';
import { who } from '../../lib/names';
import { useState } from 'react';
import { chronicle } from '../../lib/ma-soi/report';
import type { State } from '../../lib/ma-soi/rules';
import { appUrl, Paper, Qr, SendButton } from '../report';
import { ResultCards } from '../result-card';
import { PutAway, ScoreButton } from '../session-report';
import { maSoiTeam } from '../../lib/result/session';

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
    tr('Ma sói: {0}!', title),
    ...nights.map((n) => tr('Đêm {0}: {1}', n.night, n.lines.join(' '))),
    ...(actor ? [tr('Diễn sâu nhất: {0}', actor)] : []),
  ].join('\n');
  return (
    <Paper label={tr('Biên bản làng')} back={tr('Xem vai cả làng')} onBack={onClose}>
      <div className="report-head">
        <p>{tr('Biên bản làng · Ma sói')}</p>
        <h2>{title}</h2>
      </div>
      {/* Thẻ chỉ nêu phe thắng, không nêu ai thua để khỏi lộ thêm vai. */}
      <ResultCards game={tr('Ma sói')} names={{ won: [maSoiTeam(state.winner!)].filter((n) => n !== undefined), lost: [] }} />
      <dl className="chronicle">
        {nights.map((n) => (
          <div key={n.night}><dt>{tr('Đêm {0}', n.night)}</dt><dd>{n.lines.map((l, i) => <p key={i}>{l}</p>)}</dd></div>
        ))}
      </dl>
      <div className="report-body">
        <div className="report-col">
          <label className="actor">{tr('Diễn sâu nhất:')}<select value={actor} onChange={(e) => setActor(e.target.value)}>
              <option value="">{tr('Làng bầu…')}</option>
              {Array.from({ length: state.players }, (_, i) => <option key={i}>{who(i)}</option>)}
            </select>
          </label>
          <SendButton label={tr('Gửi vào nhóm chat')} text={text} url={url} />
        </div>
        <Qr url={url} caption={tr('Rủ làng khác chơi')} />
      </div>
      <div className="report-actions">
        {onAgain && <button className="primary-btn" autoFocus onClick={onAgain}>{tr('Chơi tiếp')}</button>}
        {onRoles && <button className="gold-btn" onClick={onRoles}>{tr('Đổi vai')}</button>}
        <ScoreButton />
        <PutAway className="gold-btn">{tr('Cất hộp')}</PutAway>
      </div>
    </Paper>
  );
}
