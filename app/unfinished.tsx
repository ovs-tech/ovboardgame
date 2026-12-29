'use client';
// Ván còn dở ở đầu kệ: dải chơi tiếp ván mới nhất, và danh sách mọi ván để chơi tiếp hoặc bỏ.
import Link from 'next/link';
import { useState } from 'react';
import { localGame } from '../lib/i18n';
import { useLang, useT } from '../lib/i18n/react';
import { dropMatch, type Unfinished } from '../lib/shelf/unfinished';
import { Cover } from './covers';
import { saveKey, type GameInfo } from './games';
import { Popup } from './popup';
import { useLeaveTable } from './session-report';

function useInfo() {
  const t = useT();
  return (u: Unfinished<GameInfo>, name: string) =>
    t('shelf.openInfo', { game: name, n: u.players }) + (u.color === undefined ? '' : t('shelf.openTurn', { color: t(`color.${u.color}` as 'color.0') }));
}

function Row({ match, onDropped }: { match: Unfinished<GameInfo>; onDropped: () => void }) {
  const t = useT();
  const lang = useLang();
  const info = useInfo();
  const { slug } = match.game;
  const { name } = localGame(lang, match.game);
  const [sure, setSure] = useState(false);
  // Đã chơi nhiều ván ở bàn này thì xem biên bản lượt chơi trước khi bỏ.
  const table = useLeaveTable({ slug, table: '', title: name });
  const drop = () => table.ask(() => { dropMatch(saveKey(slug)); onDropped(); });
  return (
    <li className="match-row">
      <Cover slug={slug} className="match-cover" />
      <p>
        <strong>{info(match, name)}</strong>
        <small>{t('matches.since', { date: new Date(match.id).toLocaleDateString(lang, { day: 'numeric', month: 'numeric' }) })}</small>
      </p>
      <Link href={`/${slug}/`} className="primary-btn" aria-label={`${t('shelf.resume')}: ${name}`}>{t('shelf.resume')}</Link>
      <button className="outline-btn" aria-label={`${t('matches.drop')}: ${name}`} onClick={() => (sure ? drop() : setSure(true))} onBlur={() => setSure(false)}>
        {t(sure ? 'matches.sure' : 'matches.drop')}
      </button>
      {table.sheet}
    </li>
  );
}

export function UnfinishedMatches({ matches, onDropped }: { matches: Unfinished<GameInfo>[]; onDropped: () => void }) {
  const t = useT();
  const lang = useLang();
  const info = useInfo();
  const [all, setAll] = useState(false);
  const latest = matches[0];
  if (!latest) return null;
  return (
    <section className="unfinished" aria-label={t('matches.title')}>
      <Link href={`/${latest.game.slug}/`} className="open-box">
        <span>
          <strong>{t('shelf.open')}</strong>
          <small>{info(latest, localGame(lang, latest.game).name)}</small>
        </span>
        <b>{t('shelf.resume')}</b>
      </Link>
      <button className="outline-btn" aria-haspopup="dialog" onClick={() => setAll(true)}>{t('matches.all', { n: matches.length })}</button>
      {all && (
        <Popup label={t('matches.title')} onClose={() => setAll(false)}>
          <h2>{t('matches.title')}</h2>
          <ul className="match-list">
            {matches.map((m) => <Row key={m.game.slug} match={m} onDropped={onDropped} />)}
          </ul>
          <button className="gold-btn" autoFocus onClick={() => setAll(false)}>{t('err.close')}</button>
        </Popup>
      )}
    </section>
  );
}
