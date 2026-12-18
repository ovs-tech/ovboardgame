'use client';
// Kệ game: hỏi mấy người đang ngồi, hộp nào vừa thì nhô ra; ván còn dở nằm ở dưới.
// Đầu trang là "Tối nay chơi gì?", đổi theo giờ, ngày trong tuần và dịp lễ.
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState, type MouseEvent } from 'react';
import { Chips } from './box';
import { PullBox, still } from './box-fx';
import { Cover } from './covers';
import { Community } from './community';
import { localGame } from '../lib/i18n';
import { useLang, useT } from '../lib/i18n/react';
import { readRecords, type Records } from '../lib/share/records';
import { arrange, DEFAULT_VIEW, filtered, isNew, readView, saveView, toggleFav, type View } from '../lib/shelf/shelf';
import { fitsSeats, headingKey, subKey, suggest, surprise } from '../lib/tonight/tonight';
import { GAMES, saveKey, SEATS_KEY, type GameInfo } from './games';
import { Scanner } from './scan';
import { Settings } from './settings';

const read = (key: string) => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
};

interface Unfinished { game: GameInfo; id: number; players: number; color?: number }

/** Mọi ván còn dở, mỗi game một ván (ván lưu gần nhất). `color` là màu đang tới lượt (chỉ cờ cá ngựa). */
function openBoxes() {
  const found: Unfinished[] = [];
  for (const game of GAMES) {
    const key = saveKey(game.slug);
    const match = read(key);
    if (!match) continue;
    // Local master lưu dạng danh sách [matchID, state].
    const state = new Map<string, any>(read(`${key}_state`) ?? []).get(match.id);
    if (state?.ctx?.gameover || state?.G?.over) continue;
    const color = game.slug === 'ca-ngua' && state ? state.G.players[Number(state.ctx.currentPlayer)] : undefined;
    found.push({ game, id: Number(match.id), players: match.numPlayers, color });
  }
  return found;
}

/** Giờ hiện tại, cập nhật mỗi phút để tiêu đề và gợi ý đổi theo buổi. Chưa gắn vào trang thì là null. */
function useNow() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

export default function Home() {
  const t = useT();
  const lang = useLang();
  const now = useNow();
  const [seats, setSeats] = useState(0);
  const [query, setQuery] = useState<string | null>(null);
  const [unfinished, setUnfinished] = useState<Unfinished[]>([]);
  const [view, setView] = useState<View>(DEFAULT_VIEW);
  const [filtering, setFiltering] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [settings, setSettings] = useState(false);
  const [lucky, setLucky] = useState<string | null>(null);

  const [records, setRecords] = useState<Records>({ plays: {} });
  const router = useRouter();
  const [pulled, setPulled] = useState<{ slug: string; from: DOMRect } | null>(null);

  const pull = (e: MouseEvent<HTMLAnchorElement>, slug: string) => {
    // Mở tab mới hay máy giảm chuyển động thì để liên kết chạy như thường.
    if (e.ctrlKey || e.metaKey || e.shiftKey || still()) return;
    e.preventDefault();
    router.prefetch(`/${slug}/`);
    setPulled({ slug, from: e.currentTarget.getBoundingClientRect() });
  };

  useEffect(() => {
    setRecords(readRecords());
    setSeats(Number(read(SEATS_KEY)) || 0);
    setUnfinished(openBoxes());
    setView(readView());
  }, []);

  const change = (next: View) => { setView(next); saveView(next); };
  // Ván dở mới nhất nằm ở dải dưới kệ; mọi ván dở có chấm trên hộp và lọc được.
  const open = unfinished.reduce<Unfinished | null>((best, u) => (!best || u.id > best.id ? u : best), null);
  const openSet = useMemo(() => new Set(unfinished.map((u) => u.game.slug)), [unfinished]);
  // Lần chơi gần nhất: ván xong gần nhất hoặc ván dở (id ván là lúc bắt đầu).
  const last = useMemo(() => {
    const all = { ...records.last };
    for (const u of unfinished) all[u.game.slug] = Math.max(all[u.game.slug] ?? 0, u.id);
    return all;
  }, [records, unfinished]);

  const pick = (n: number) => {
    const next = seats === n ? 0 : n;
    setSeats(next);
    setLucky(null);
    localStorage.setItem(SEATS_KEY, JSON.stringify(next));
  };
  // Một người thì chơi với máy nên hộp nào cũng vừa.
  const fits = (g: GameInfo) => fitsSeats(g, seats);
  const q = query?.trim().toLowerCase();
  const shown = (now ? arrange(GAMES, now, view, last, openSet) : GAMES).filter((g) => !q || g.name.toLowerCase().includes(q) || localGame(lang, g).name.toLowerCase().includes(q));

  // Đổi theo ngày và buổi (không đổi theo từng phút), nên chỉ tính lại khi buổi, số người hay lịch sử chơi đổi.
  const partKey = now ? `${now.toDateString()}|${headingKey(now)}` : '';
  const picks = useMemo(
    () => (now ? suggest(now, GAMES, { seats, plays: records.plays }) : []),
    [partKey, seats, records], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const lucked = lucky ? GAMES.find((g) => g.slug === lucky) : undefined;
  const roll = () => setLucky(surprise(GAMES, seats, Math.random(), [...picks.map((p) => p.slug), ...(lucky ? [lucky] : [])]));

  const range = (g: GameInfo) => t('tonight.range', { n: g.min === g.max ? g.min : `${g.min}–${g.max}` });
  const card = (g: GameInfo, why: string) => {
    const local = localGame(lang, g);
    return (
      <Link key={g.slug} href={`/${g.slug}/`} className="tonight-card" style={{ '--box': g.color } as React.CSSProperties}>
        <Cover slug={g.slug} className="tonight-cover" />
        <span>
          <strong>{local.name}</strong>
          <em>{why}</em>
          <small>{range(g)} · {local.time}</small>
        </span>
      </Link>
    );
  };

  const openGame = open && localGame(lang, open.game);
  const stampUnit = t('shelf.stamp', { n: 0 }).split('|')[1];

  return (
    <main className="screen shelf-screen">
      <header className="shelf-head">
        <h1>{now ? t(headingKey(now)) : t('tonight.generic')}</h1>
        <button className="settings-btn" aria-haspopup="dialog" onClick={() => setSettings(true)}>{t('shelf.settings')}</button>
        {query === null ? (
          <button className="pull-tab" onClick={() => setQuery('')}>{t('shelf.search')}</button>
        ) : (
          <input className="pull-tab" type="search" aria-label={t('shelf.searchLabel')} placeholder={t('shelf.searchHint')} autoFocus value={query}
            onChange={(e) => setQuery(e.target.value)} onBlur={() => { if (!query) setQuery(null); }} />
        )}
      </header>
      {settings && <Settings close={() => setSettings(false)} />}
      {now && !q && picks.length > 0 && (
        <section className="tonight" aria-label={t(headingKey(now))}>
          <p className="tonight-sub">{t(subKey(now))}</p>
          <div className="tonight-row">
            {picks.map((p) => card(GAMES.find((g) => g.slug === p.slug)!, t(`tonight.why.${p.why}`)))}
            {lucked && card(lucked, t('tonight.why.pick'))}
            <button className="outline-btn tonight-dice" onClick={roll}>{t('tonight.surprise')}</button>
          </div>
        </section>
      )}
      <div className="seat-pick" role="group" aria-label={t('shelf.seats')}>
        <span>{t('shelf.seats')}</span>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <button key={n} aria-pressed={seats === n} onClick={() => pick(n)}>{n}</button>
        ))}
        <button className="filter-btn" aria-expanded={filtering} aria-controls="shelf-filter" onClick={() => setFiltering(!filtering)}>
          {t('shelf.filter')}{filtered(view) && <i aria-hidden="true" />}
        </button>
      </div>
      {filtering && (
        <section id="shelf-filter" className="shelf-filter">
          <Chips label={t('shelf.show')} value={view.show} onChange={(show) => change({ ...view, show })}
            options={[[t('shelf.show.all'), 'all'], [`♥ ${t('shelf.show.fav')}`, 'fav'], [t('shelf.show.open'), 'open']]} />
          <Chips label={t('shelf.sort')} value={view.sort} onChange={(sort) => change({ ...view, sort })}
            options={[[t('shelf.sort.new'), 'new'], [t('shelf.sort.recent'), 'recent']]} />
        </section>
      )}
      <button className="outline-btn" onClick={() => setScanning(true)}>{t('shelf.scan')}</button>
      {scanning && <Scanner close={() => setScanning(false)} />}
      <div className="shelf">
        {shown.map((g) => {
          const faved = view.fav.includes(g.slug);
          return (
          <div key={g.slug} className={`slot${seats ? (fits(g) ? ' fit' : ' unfit') : ''}`}>
            <div className="holder">
            <Link href={`/${g.slug}/`} aria-label={`${localGame(lang, g).name}${now && isNew(g.added, now) ? ` — ${t('shelf.new')}` : ''}`} title={localGame(lang, g).name} className={`box${pulled?.slug === g.slug ? ' gone' : ''}`} style={{ '--box': g.color } as React.CSSProperties} onClick={(e) => pull(e, g.slug)}>
              <Cover slug={g.slug} />
              {now && isNew(g.added, now) && <b className="new-tag" aria-hidden="true">{t('shelf.new')}</b>}
              {records.plays[g.slug] && (
                <b className="stamp">{t('shelf.stamp', { n: records.plays[g.slug]! }).split('|')[0]}{' '}<br />{stampUnit}</b>
              )}
            </Link>
            {/* Ghim hộp yêu thích: nằm trên ván gỗ dưới hộp, không che bìa. */}
            <button className="fav-btn" aria-pressed={faved} title={t(faved ? 'shelf.favDel' : 'shelf.favAdd', { game: localGame(lang, g).name })}
              aria-label={t(faved ? 'shelf.favDel' : 'shelf.favAdd', { game: localGame(lang, g).name })} onClick={() => change(toggleFav(view, g.slug))}>
              {faved ? '♥' : '♡'}
            </button>
            {openSet.has(g.slug) && <b className="open-tag">{t('shelf.openTag')}</b>}
            </div>
            {/* Chú thích tên hộp: bìa không dịch nên người nước ngoài rê chuột hoặc focus để đọc tên. */}
            <span className="box-tip" aria-hidden="true">
              <b>{localGame(lang, g).name}</b>
              {lang !== 'vi' && <small>{g.name}</small>}
            </span>
          </div>
          );
        })}
        {!shown.length && <p>{t(!q && view.show === 'fav' ? 'shelf.noneFav' : !q && view.show === 'open' ? 'shelf.noneOpen' : 'shelf.none')}</p>}
      </div>
      {pulled && <PullBox slug={pulled.slug} from={pulled.from} onDone={() => router.push(`/${pulled.slug}/`)} />}
      {open && openGame && (
        <Link href={`/${open.game.slug}/`} className="open-box">
          <span>
            <strong>{t('shelf.open')}</strong>
            <small>
              {t('shelf.openInfo', { game: openGame.name, n: open.players })}
              {open.color !== undefined && t('shelf.openTurn', { color: t(`color.${open.color}` as 'color.0') })}
            </small>
          </span>
          <b>{t('shelf.resume')}</b>
        </Link>
      )}
      {(records.fastest !== undefined || records.kicks) && (
        <section className="records">
          <h2>{t('rec.title')}</h2>
          {records.fastest !== undefined && <p>{t('rec.fastest')} <strong>{t('rec.minutes', { n: Math.max(1, Math.round(records.fastest / 60000)) })}</strong></p>}
          {records.kicks && <p>{t('rec.kicks')} <strong>{t('rec.kicksVal', { name: records.kicks.name, n: records.kicks.n })}</strong></p>}
        </section>
      )}
      <footer className="shelf-foot">
        <Community />
        <small className="version">{t('shelf.version', { v: process.env.NEXT_PUBLIC_VERSION ?? '' })}</small>
      </footer>
    </main>
  );
}
