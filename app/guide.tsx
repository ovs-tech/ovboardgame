'use client';
// Tờ hướng dẫn kiểu sách lật: nội dung tự chia trang theo màn hình, vuốt hoặc bấm mũi tên để lật.
import { tr } from '../lib/i18n';
import { useContext, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { CardDocs, CardTile } from './card-info';
import { Cover } from './covers';
import { GAMES } from './games';
import { GAP, paginate, type Sheet } from '../lib/share/paginate';

const TILE = 134; // bề rộng tối thiểu của một lá trong lưới

interface Block extends Sheet {
  node: ReactNode;
}

export function Guide({ title, how, house, action, onClose }: {
  title: string;
  how: string[];
  house?: ReactNode;
  action?: { label: string; run: () => void };
  onClose: () => void;
}) {
  const docs = useContext(CardDocs);
  const info = GAMES.find((g) => g.name === title);

  const chapters = [tr('Cách chơi')];
  const blocks: Block[] = [{
    chapter: 0,
    node: (
      <header className="guide-hero">
        {info && <Cover slug={info.slug} className="guide-cover" />}
        <small>{tr('Tờ hướng dẫn')}</small>
        <h2>{title}</h2>
        {info && (
          <>
            <p>{info.about}</p>
            <div>
              <span>{tr('👥 {0} người', info.min === info.max ? info.min : `${info.min}–${info.max}`)}</span>
              <span>⏱️ {info.time}</span>
              {docs && <span>{tr('🃏 {0} loại lá', docs.length)}</span>}
            </div>
          </>
        )}
      </header>
    ),
  }];
  how.forEach((r, n) => {
    // Câu mở đầu bằng "Đêm: …" thì tách chữ đầu làm tiêu đề cho dễ lướt.
    const [, lead, rest] = /^([^.:]{2,32}):\s(.+)$/.exec(r) ?? [];
    blocks.push({ chapter: 0, node: <div className="guide-step" data-n={n + 1}><div>{lead && <b>{lead}</b>}{rest ?? r}</div></div> });
  });
  if (docs) {
    const chapter = chapters.push(tr('Từng lá bài')) - 1;
    for (const group of new Set(docs.map((d) => d.group))) {
      if (group) blocks.push({ chapter, title: true, node: <h3 className="card-group">{group}</h3> });
      for (const d of docs.filter((x) => x.group === group)) blocks.push({ chapter, tile: true, node: <CardTile doc={d} /> });
    }
  }
  if (house) blocks.push({ chapter: chapters.push(tr('Luật nhà mình')) - 1, alone: true, node: house });

  const view = useRef<HTMLDivElement>(null);
  const ruler = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<{ pages: number[][]; cols: number } | null>(null);
  const [at, setAt] = useState(0);
  const [turn, setTurn] = useState<{ from: number; back: boolean } | null>(null);
  const swipe = useRef<[number, number] | null>(null);

  // Đo lại khi khổ màn hình hoặc chữ đổi.
  useLayoutEffect(() => {
    const box = view.current!, list = ruler.current!;
    const measure = () => {
      const style = getComputedStyle(list);
      const width = list.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const room = box.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
      const cols = Math.max(1, Math.floor((width + GAP) / (TILE + GAP)));
      list.style.setProperty('--cols', `${cols}`);
      const heights = Array.from(list.children, (el) => (el as HTMLElement).offsetHeight);
      setLayout({ pages: paginate(blocks, heights, room, cols), cols });
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(box);
    void document.fonts?.ready.then(() => view.current && measure());
    return () => watch.disconnect();
  }, [how.join('|'), docs, !!house]); // eslint-disable-line react-hooks/exhaustive-deps

  const pages = layout?.pages ?? [];
  const page = Math.min(at, Math.max(0, pages.length - 1));
  const go = (to: number) => {
    if (to < 0 || to >= pages.length || to === page) return;
    setTurn(matchMedia('(prefers-reduced-motion: reduce)').matches ? null : { from: page, back: to < page });
    setAt(to);
  };
  const chapterOf = (p: number) => blocks[pages[p]?.[0] ?? 0]!.chapter;
  const sheet = (p: number, className: string, onEnd?: () => void) => (
    <div key={`${p}-${className}`} className={`book-page ${className}`} style={{ '--cols': layout?.cols } as CSSProperties}
      onAnimationEnd={(e) => { if (e.target === e.currentTarget) onEnd?.(); }}>
      {pages[p]?.map((i) => <div key={i} className={blocks[i]!.tile ? 'block tile' : 'block'}>{blocks[i]!.node}</div>)}
      <span className="folio">{p + 1}</span>
    </div>
  );

  // Lật tới: trang cũ lật đi, lộ trang mới. Lật lùi: trang mới lật trở lại đè lên trang cũ.
  const done = () => setTurn(null);
  const leaves = !turn ? [sheet(page, 'flat')]
    : turn.back ? [sheet(turn.from, 'flat'), sheet(page, 'flip-back', done)]
    : [sheet(page, 'flat'), sheet(turn.from, 'flip', done)];

  return (
    <div className="sheet-back book-back" role="dialog" aria-modal="true" aria-label={tr('{0} — tờ hướng dẫn', title)}
      style={{ '--box': info?.color ?? 'var(--accent)' } as CSSProperties}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(page + 1);
        if (e.key === 'ArrowLeft') go(page - 1);
      }}>
      <button className="link sheet-close" onClick={onClose} autoFocus>{tr('← Gấp lại')}</button>
      {chapters.length > 1 && (
        <div className="book-marks">
          {chapters.map((name, i) => (
            <button key={name} aria-pressed={chapterOf(page) === i} onClick={() => go(pages.findIndex((_, p) => chapterOf(p) === i))}>{name}</button>
          ))}
        </div>
      )}
      <div className="book" ref={view}
        onPointerDown={(e) => { swipe.current = [e.clientX, e.clientY]; }}
        onPointerCancel={() => { swipe.current = null; }}
        onPointerUp={(e) => {
          const from = swipe.current;
          swipe.current = null;
          if (!from) return;
          const dx = e.clientX - from[0];
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - from[1])) go(page + (dx < 0 ? 1 : -1));
        }}>
        <div className="book-page ruler" ref={ruler} aria-hidden inert>
          {blocks.map((b, i) => <div key={i} className={b.tile ? 'block tile' : 'block'}>{b.alone ? null : b.node}</div>)}
        </div>
        {leaves}
      </div>
      {pages.length > 1 && (
        <nav className="book-nav" aria-label={tr('Lật trang')}>
          <button aria-label={tr('Trang trước')} disabled={page === 0} onClick={() => go(page - 1)}>‹</button>
          <span aria-live="polite">{tr('Trang {0}/{1}', page + 1, pages.length)}</span>
          <button aria-label={tr('Trang sau')} disabled={page === pages.length - 1} onClick={() => go(page + 1)}>›</button>
        </nav>
      )}
      {action && <button className="primary-btn" onClick={action.run}>{action.label}</button>}
    </div>
  );
}
