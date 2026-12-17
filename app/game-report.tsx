'use client';
// Biên bản cuối ván cho mọi game không có biên bản riêng: ai thắng, thành tích từng ghế, thẻ linh vật, gửi nhóm chat.
import { useEffect, useState } from 'react';
import { tr } from '../lib/i18n';
import { who } from '../lib/names';
import { detailOf } from '../lib/result/detail';
import { resultOf, type Result } from '../lib/result/result';
import { appUrl, Paper, Qr, SendButton } from './report';
import { namesOf, ResultCards } from './result-card';
import { PutAway, ScoreButton } from './session-report';

export interface Report {
  slug: string;
  result: Result;
  /** Thành tích theo ghế; ghế không có gì để đếm thì chuỗi rỗng. */
  details: string[];
  /** Ván mới; trong phòng chỉ máy chủ phòng có. */
  onAgain?: () => void;
}

/** null khi ván chưa xong, hoặc game tự có biên bản. */
export function reportOf(slug: string, state: object, count: number, onAgain?: () => void): Report | null {
  const result = resultOf(slug, state, count);
  return result && { slug, result, details: Array.from({ length: count }, (_, p) => detailOf(slug, state, p)), onAgain };
}

/** Tự mở một nhịp sau khi ván xong (bàn kịp lật bài, đi nốt quân); gấp lại rồi vẫn mở lại được. */
export function GameSheet({ game, report: { slug, result, details, onAgain } }: { game: string; report: Report }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setOpen(true), 2500);
    return () => clearTimeout(timer);
  }, []);
  if (!open) return <button className="gold-btn result-open" onClick={() => setOpen(true)}>{tr('Xem biên bản')}</button>;

  const names = namesOf(result);
  const title = names.won.length ? tr('{0} thắng!', names.won.join(', ')) : result.losers.length ? tr('Cả đội thua') : tr('Hoà!');
  // Người thắng đứng đầu; mật danh có một máy cầm cả đội nên không liệt kê ghế.
  const seats = slug === 'mat-danh' ? [] : details.map((_, p) => p)
    .sort((a, b) => Number(result.winners.includes(b)) - Number(result.winners.includes(a)));
  const rows = seats.map((p) => ({ p, mark: result.winners.includes(p) ? '🏆' : '', detail: details[p]! }));
  const url = appUrl(`/${slug}/`);
  const text = [`${game}: ${title}`, ...rows.map((r) => [r.mark, who(r.p), r.detail && `— ${r.detail}`].filter(Boolean).join(' '))].join('\n');
  return (
    <Paper label={tr('Biên bản ván')} back={tr('Xem bàn')} onBack={() => setOpen(false)}>
      <div className="report-head">
        <p>{tr('Biên bản ván · {0}', game)}</p>
        <h2>{title}</h2>
      </div>
      <ResultCards game={game} names={names} extra={<>
        <SendButton label={tr('Gửi vào nhóm chat')} text={text} url={url} />
        <Qr url={url} caption={tr('Quét để mang tủ game này về')} />
      </>} />
      {rows.length > 0 && (
        <ul className="awards">
          {rows.map((r) => (
            <li key={r.p}>
              <span className="seat-no">{r.mark || r.p + 1}</span>
              <strong>{who(r.p)}</strong>
              <b>{r.detail}</b>
            </li>
          ))}
        </ul>
      )}
      <div className="report-actions">
        {onAgain && <button className="primary-btn" autoFocus onClick={onAgain}>{tr('Chơi tiếp')}</button>}
        <ScoreButton />
        <PutAway className="gold-btn">{tr('Cất hộp')}</PutAway>
      </div>
    </Paper>
  );
}
