'use client';
// Khung sách lật: nội dung tự chia trang theo màn hình, vuốt hoặc bấm mũi tên để lật. Dùng cho tờ hướng dẫn và sổ sửa lỗi.
import { tr } from '../lib/i18n';
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { GAP, paginate, type Sheet } from '../lib/share/paginate';

const TILE = 134; // bề rộng tối thiểu của một lá trong lưới

export interface Block extends Sheet {
  /** Hàm thì nhận lệnh mở chương khác (mục lục). */
  node: ReactNode | ((open: (chapter: number) => void) => ReactNode);
}

export function Book({ label, color, chapters, blocks, version, start = 0, className = '', action, onClose }: {
  label: string;
  color: string;
  chapters: string[];
  blocks: Block[];
  /** Đổi thì đo lại trang. */
  version: string;
  start?: number;
  className?: string;
  action?: { label: string; run: () => void };
  onClose: () => void;
}) {
  const view = useRef<HTMLDivElement>(null);
  const ruler = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<{ pages: number[][]; cols: number } | null>(null);
  const [at, setAt] = useState<number | null>(null); // null: chưa lật, mở ở chương `start`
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
  }, [version]); // eslint-disable-line react-hooks/exhaustive-deps

  const pages = layout?.pages ?? [];
  const first = (chapter: number) => Math.max(0, pages.findIndex((p) => blocks[p[0]!]!.chapter === chapter));
  const page = Math.min(at ?? first(start), Math.max(0, pages.length - 1));
  const go = (to: number) => {
    if (to < 0 || to >= pages.length || to === page) return;
    setTurn(matchMedia('(prefers-reduced-motion: reduce)').matches ? null : { from: page, back: to < page });
    setAt(to);
  };
  const open = (chapter: number) => go(first(chapter));
  const chapterOf = (p: number) => blocks[pages[p]?.[0] ?? 0]!.chapter;
  const draw = (b: Block) => (typeof b.node === 'function' ? b.node(open) : b.node);
  const sheet = (p: number, className: string, onEnd?: () => void) => (
    <div key={`${p}-${className}`} className={`book-page ${className}`} style={{ '--cols': layout?.cols } as CSSProperties}
      onAnimationEnd={(e) => { if (e.target === e.currentTarget) onEnd?.(); }}>
      {pages[p]?.map((i) => <div key={i} className={blocks[i]!.tile ? 'block tile' : 'block'}>{draw(blocks[i]!)}</div>)}
      <span className="folio">{p + 1}</span>
    </div>
  );

  // Lật tới: trang cũ lật đi, lộ trang mới. Lật lùi: trang mới lật trở lại đè lên trang cũ.
  const done = () => setTurn(null);
  const leaves = !turn ? [sheet(page, 'flat')]
    : turn.back ? [sheet(turn.from, 'flat'), sheet(page, 'flip-back', done)]
    : [sheet(page, 'flat'), sheet(turn.from, 'flip', done)];

  return (
    <div className={`sheet-back book-back ${className}`} role="dialog" aria-modal="true" aria-label={label}
      style={{ '--box': color } as CSSProperties}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(page + 1);
        if (e.key === 'ArrowLeft') go(page - 1);
        if (e.key === 'Escape') { e.preventDefault(); onClose(); } // kẻo trình duyệt đóng luôn hộp thoại nằm dưới
      }}>
      <button className="link sheet-close" onClick={onClose} autoFocus>{tr('← Gấp lại')}</button>
      {chapters.length > 1 && (
        <div className="book-marks">
          {chapters.map((name, i) => (
            <button key={name} aria-pressed={chapterOf(page) === i} onClick={() => open(i)}>{name}</button>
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
          {blocks.map((b, i) => <div key={i} className={b.tile ? 'block tile' : 'block'}>{b.alone ? null : draw(b)}</div>)}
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
