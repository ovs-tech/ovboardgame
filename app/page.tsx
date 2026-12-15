'use client';
// Kệ game: hỏi mấy người đang ngồi, hộp nào vừa thì nhô ra; ván còn dở nằm ở dưới.
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type MouseEvent } from 'react';
import { PullBox, still } from './box-fx';
import { Cover } from './covers';
import { NAMES } from './ca-ngua/board';
import { Community } from './community';
import { readRecords, type Records } from '../lib/share/records';
import { GAMES, saveKey, SEATS_KEY, type GameInfo } from './games';
import { Scanner } from './scan';
import { Settings } from './skin';

const read = (key: string) => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
};

/** Ván dở mới nhất, kèm câu mô tả. */
function openBox() {
  let best: { game: GameInfo; id: number; text: string } | null = null;
  for (const game of GAMES) {
    const key = saveKey(game.slug);
    const match = read(key);
    if (!match || (best && Number(match.id) <= best.id)) continue;
    // Local master lưu dạng danh sách [matchID, state].
    const state = new Map<string, any>(read(`${key}_state`) ?? []).get(match.id);
    if (state?.ctx?.gameover || state?.G?.over) continue;
    const turn = game.slug === 'ca-ngua' && state
      ? ` · đang tới lượt ${NAMES[state.G.players[Number(state.ctx.currentPlayer)]]}`
      : '';
    best = { game, id: Number(match.id), text: `${game.name} · ${match.numPlayers} người${turn}` };
  }
  return best;
}

export default function Home() {
  const [seats, setSeats] = useState(0);
  const [query, setQuery] = useState<string | null>(null);
  const [open, setOpen] = useState<ReturnType<typeof openBox>>(null);
  const [scanning, setScanning] = useState(false);
  const [settings, setSettings] = useState(false);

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
    setOpen(openBox());
  }, []);

  const pick = (n: number) => {
    const next = seats === n ? 0 : n;
    setSeats(next);
    localStorage.setItem(SEATS_KEY, JSON.stringify(next));
  };
  // Một người thì chơi với máy nên hộp nào cũng vừa.
  const fits = (g: GameInfo) => !seats || (seats === 1 && g.bots !== false) || (seats >= g.min && seats <= g.max);
  const shown = GAMES.filter((g) => !query || g.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <main className="screen shelf-screen">
      <header className="shelf-head">
        <h1>Tối nay chơi gì?</h1>
        <button className="settings-btn" aria-haspopup="dialog" onClick={() => setSettings(true)}>⚙ Cài đặt</button>
        {query === null ? (
          <button className="pull-tab" onClick={() => setQuery('')}>Tìm hộp…</button>
        ) : (
          <input className="pull-tab" type="search" aria-label="Tìm hộp" placeholder="Tên game" autoFocus value={query}
            onChange={(e) => setQuery(e.target.value)} onBlur={() => { if (!query) setQuery(null); }} />
        )}
      </header>
      {settings && <Settings close={() => setSettings(false)} />}
      <div className="seat-pick" role="group" aria-label="Mấy người đang ngồi đây?">
        <span>Mấy người đang ngồi đây?</span>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <button key={n} aria-pressed={seats === n} onClick={() => pick(n)}>{n}</button>
        ))}
      </div>
      <button className="outline-btn" onClick={() => setScanning(true)}>Quét mã vào phòng</button>
      {scanning && <Scanner close={() => setScanning(false)} />}
      <div className="shelf">
        {shown.map((g) => (
          <div key={g.slug} className={`slot${seats ? (fits(g) ? ' fit' : ' unfit') : ''}`}>
            <Link href={`/${g.slug}/`} className={`box${pulled?.slug === g.slug ? ' gone' : ''}`} style={{ '--box': g.color } as React.CSSProperties} onClick={(e) => pull(e, g.slug)}>
              <Cover slug={g.slug} />
              {records.plays[g.slug] && <b className="stamp">{records.plays[g.slug]}<br />ván</b>}
            </Link>
          </div>
        ))}
        {!shown.length && <p>Không có hộp nào tên vậy.</p>}
      </div>
      {pulled && <PullBox slug={pulled.slug} from={pulled.from} onDone={() => router.push(`/${pulled.slug}/`)} />}
      {open && (
        <Link href={`/${open.game.slug}/`} className="open-box">
          <span>
            <strong>Hộp còn mở trên bàn</strong>
            <small>{open.text}</small>
          </span>
          <b>Chơi tiếp</b>
        </Link>
      )}
      {(records.fastest !== undefined || records.kicks) && (
        <section className="records">
          <h2>Kỷ lục nhà mình</h2>
          {records.fastest !== undefined && <p>Ván cá ngựa nhanh nhất: <strong>{Math.max(1, Math.round(records.fastest / 60000))} phút</strong></p>}
          {records.kicks && <p>Đá nhiều nhất một ván: <strong>{records.kicks.name}, {records.kicks.n} lần</strong></p>}
        </section>
      )}
      <footer className="shelf-foot">
        <Community />
        <small className="version">Phiên bản {process.env.NEXT_PUBLIC_VERSION}</small>
      </footer>
    </main>
  );
}
