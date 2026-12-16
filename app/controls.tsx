'use client';
// Icon của các kiểu chơi và bảng hoạt hoạ "điều khiển thế nào" hiện lúc vào bàn.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { GESTURES, gesturesOf, INTRO_KEY, introKey, introShown, type Gesture, type Mode } from '../lib/controls/controls';
import { useT } from '../lib/i18n/react';
import './controls.css';

/** Bỏ `slug` là hỏi cài đặt chung. */
export const introOn = (slug?: string) => introShown(slug ? localStorage.getItem(introKey(slug)) : null, localStorage.getItem(INTRO_KEY));

/** Cài đặt chung: đổi là xoá lựa chọn riêng của từng game. */
export function setIntroAll(on: boolean) {
  localStorage.setItem(INTRO_KEY, on ? '1' : '0');
  for (const slug of Object.keys(GESTURES)) localStorage.removeItem(introKey(slug));
}

// Hình nét đơn, khung 24×24.
const ICONS: Record<Mode, string> = {
  solo: 'M7 6a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM2.5 19c0-6 9-6 9 0M14 10h8v7h-8zM18 10V7M17 13h.01M19 13h.01',
  middle: 'M8 8h8v8H8zM12 2.5h.01M12 21.5h.01M2.5 12h.01M21.5 12h.01M12 5h.01M12 19h.01M5 12h.01M19 12h.01',
  sides: 'M8 6h8v12H8zM3 9.5h.01M21 9.5h.01M1.5 16c0-4 3-4 3 0M19.5 16c0-4 3-4 3 0',
  pass: 'M8 9h8v12H8zM4 9c1-8 15-8 16 0M17 7l3 2 2-3',
  host: 'M3 10v5h4l9 4V6l-9 4zM7 15v5h3v-4M19 9l2-2M19.5 12.5H22M19 16l2 2',
  rooms: 'M3 9h6v12H3zM15 9h6v12h-6zM8 5c2-3 6-3 8 0M10.5 6.5c1-1 2-1 3 0',
  remote: 'M7 2h10v20H7zM12 8h.01M12 5.5v.01M9.5 8h.01M14.5 8h.01M12 10.5v.01M10 15h4M10 18h4',
};

export function ModeIcon({ mode }: { mode: Mode }) {
  return <svg className="mode-icon" viewBox="0 0 24 24" aria-hidden><path d={ICONS[mode]} /></svg>;
}

/** Dòng "Kiểu chơi" trên mặt sau hộp. */
export function ModeLine({ mode }: { mode: Mode }) {
  const t = useT();
  return <p className="mode"><ModeIcon mode={mode} />{t('box.mode', { mode: t(`mode.${mode}`) })}</p>;
}

// Các mảnh ghép của hình động, khung 120×90.
const Person = ({ x, y, c, className }: { x: number; y: number; c: string; className?: string }) => (
  <g transform={`translate(${x} ${y})`}><g className={className} fill={c}><circle cy="-5" r="5" /><path d="M-8 9a8 8 0 0 1 16 0z" /></g></g>
);
const Phone = ({ x, y, w = 24, h = 36 }: { x: number; y: number; w?: number; h?: number }) => (
  <g><rect className="c-ink" x={x - w / 2} y={y - h / 2} width={w} height={h} rx="4" /><rect className="c-screen" x={x - w / 2 + 3} y={y - h / 2 + 3} width={w - 6} height={h - 6} rx="2" /></g>
);
/** Bàn tay chỉ, đầu ngón ở toạ độ (x, y). `className` là phần chuyển động. */
const Finger = ({ x, y, className }: { x: number; y: number; className?: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <g className={className}>
      <path className="c-finger" d="M-4 3a4 4 0 0 1 8 0v10l9 2c3 1 4 3 4 6l-1 8c-1 4-3 5-7 5h-7c-3 0-5-1-7-4l-8-11c-2-3 1-6 4-4l5 5z" />
    </g>
  </g>
);
const CardBack = ({ x, y }: { x: number; y: number }) => (
  <g><rect x={x} y={y} width="34" height="50" rx="4" fill="#a93240" stroke="#22160f" /><rect x={x + 4} y={y + 4} width="26" height="42" rx="2" fill="none" stroke="#f6e9c9" strokeDasharray="3 3" /></g>
);
const CardFront = ({ x, y }: { x: number; y: number }) => (
  <g><rect x={x} y={y} width="34" height="50" rx="4" fill="#fbf4e2" stroke="#22160f" /><path d={`M${x + 17} ${y + 37}c-16-10-10-26 0-16 10-10 16 6 0 16z`} fill="#b9301f" /></g>
);

const RED = '#c8402f', GREEN = '#2f7d55', BLUE = '#35619c', GOLD = '#d99a1c';

const MODE_SCENES: Record<Mode, ReactNode> = {
  solo: <><Phone x={60} y={45} /><Person x={60} y={78} c={BLUE} className="c-turn" /><g className="c-turn c-late"><rect x="50" y="4" width="20" height="15" rx="4" fill={GOLD} /><circle className="c-ink" cx="56" cy="11" r="2" /><circle className="c-ink" cx="64" cy="11" r="2" /></g></>,
  middle: <><Phone x={60} y={45} /><Person x={60} y={78} c={BLUE} className="c-four" /><Person x={24} y={45} c={RED} className="c-four c-q1" /><Person x={60} y={13} c={GREEN} className="c-four c-q2" /><Person x={96} y={45} c={GOLD} className="c-four c-q3" /></>,
  sides: <><Phone x={60} y={45} w={48} h={32} /><Person x={18} y={45} c={BLUE} className="c-turn" /><Person x={102} y={45} c={RED} className="c-turn c-late" /></>,
  pass: <><Person x={20} y={70} c={BLUE} /><Person x={60} y={22} c={RED} /><Person x={100} y={70} c={GREEN} /><g className="c-pass"><Phone x={28} y={52} w={18} h={28} /></g></>,
  host: <><Phone x={60} y={47} /><path className="c-wave" d="M78 36q8 11 0 22M84 30q14 17 0 34M42 36q-8 11 0 22M36 30q-14 17 0 34" /><path fill={GOLD} d="M62 4a10 10 0 1 0 9 14 8 8 0 0 1-9-14z" /><Person x={16} y={74} c={BLUE} /><Person x={104} y={74} c={RED} /><Person x={16} y={24} c={GREEN} /><Person x={104} y={24} c={GOLD} /></>,
  rooms: <><Phone x={22} y={40} /><Phone x={60} y={40} /><Phone x={98} y={40} /><Person x={22} y={74} c={BLUE} /><Person x={60} y={74} c={RED} /><Person x={98} y={74} c={GREEN} /><path className="c-wave" d="M30 14q11-9 22 0M68 14q11-9 22 0" /></>,
  remote: <><rect className="c-ink" x="6" y="12" width="70" height="48" rx="5" /><rect className="c-screen" x="10" y="16" width="62" height="40" rx="2" /><path className="c-line" d="M30 70h22M41 60v10" /><rect className="c-ink" x="88" y="24" width="24" height="58" rx="9" /><circle className="c-blink" cx="100" cy="40" r="6" fill={GOLD} /><Person x={41} y={38} c={BLUE} /></>,
};

const GESTURE_SCENES: Record<Gesture, ReactNode> = {
  tap: <><rect className="c-paper" x="34" y="14" width="52" height="40" rx="8" /><circle className="c-ripple" cx="60" cy="34" r="12" /><Finger x={60} y={36} className="c-tap" /></>,
  drag: <><circle className="c-target" cx="92" cy="28" r="12" /><g className="c-drag"><circle cx="30" cy="40" r="11" fill={RED} stroke="#fff" strokeWidth="2" /><Finger x={30} y={42} /></g></>,
  shake: <><g className="c-shake"><rect className="c-paper" x="26" y="18" width="24" height="24" rx="5" /><circle className="c-ink" cx="33" cy="25" r="2.5" /><circle className="c-ink" cx="43" cy="35" r="2.5" /><rect className="c-paper" x="54" y="24" width="24" height="24" rx="5" /><circle className="c-ink" cx="66" cy="36" r="2.5" /></g><path className="c-wave" d="M20 20q-8 12 0 24M86 24q8 12 0 24" /><Finger x={60} y={46} className="c-press" /></>,
  squeeze: <><CardFront x={42} y={10} /><g className="c-squeeze"><CardBack x={42} y={10} /><Finger x={66} y={48} /></g></>,
  swipe: <><ellipse className="c-target" cx="60" cy="18" rx="30" ry="13" /><g className="c-swipe"><CardFront x={43} y={34} /><Finger x={60} y={62} /></g></>,
  peek: <><g className="c-flip-back"><CardBack x={43} y={10} /></g><g className="c-flip-front"><CardFront x={43} y={10} /></g><Finger x={62} y={44} className="c-tap" /></>,
  hold: <><g className="c-while"><CardFront x={43} y={2} /></g><rect className="c-btn" x="28" y="56" width="64" height="18" rx="9" /><Finger x={60} y={64} className="c-press" /></>,
  pull: <><g fill="#c99a5b" stroke="#5b4330">{[14, 27, 53, 66].map((y) => <rect key={y} x="36" y={y} width="48" height="12" rx="2" />)}</g><g className="c-pull"><rect x="36" y="40" width="48" height="12" rx="2" fill="#e8c98a" stroke="#5b4330" /><Finger x={78} y={46} /></g></>,
  keys: <><rect className="c-paper" x="14" y="30" width="28" height="28" rx="7" /><rect className="c-paper" x="78" y="30" width="28" height="28" rx="7" /><path className="c-line" d="M31 37l-7 7 7 7M89 37l7 7-7 7" /><circle className="c-blink" cx="60" cy="44" r="15" fill={GOLD} /><path className="c-line" d="M53 44l5 5 9-10" /></>,
};

function Scene({ art, title, text }: { art: ReactNode; title: string; text: string }) {
  return (
    <figure>
      <svg viewBox="0 0 120 90" aria-hidden>{art}</svg>
      <figcaption><strong>{title}</strong>{text}</figcaption>
    </figure>
  );
}

/** Phòng nhiều máy: ai cũng xem xong (`go`) mới chơi. */
export interface Gate {
  go: boolean;
  ready: number;
  total: number;
  done: () => void;
  /** Chỉ máy chủ phòng: bắt đầu luôn, không đợi. */
  force?: () => void;
}

/**
 * Bảng phủ bàn chơi lúc mới vào: cách ngồi, rồi từng thao tác. Chạm ngoài hay bấm nút là xem xong.
 * `done`: đã xem xong, đang đợi máy khác; `hidden`: máy này tắt hướng dẫn, chỉ hiện dòng đợi.
 */
export function Intro({ slug, mode, gate, done, hidden, close }: {
  slug: string; mode: Mode; gate?: Gate; done: boolean; hidden: boolean; close: () => void;
}) {
  const t = useT();
  const go = useRef<HTMLButtonElement>(null);
  const [skip, setSkip] = useState(() => !introOn(slug));
  useEffect(() => go.current?.focus(), []);
  return (
    <div className="intro-back" role="dialog" aria-modal="true" aria-label={t('intro.title')}
      onClick={(e) => { if (e.target === e.currentTarget) close(); }}
      onKeyDown={(e) => { if (e.key === 'Escape') close(); }}>
      <div className="intro-card">
        <h2>{t('intro.title')}</h2>
        {!hidden && <div className="intro-scenes">
          <Scene art={MODE_SCENES[mode]} title={t(`mode.${mode}`)} text={t(`mode.${mode}.how`)} />
          {gesturesOf(slug, mode).map((g) => (
            <Scene key={g} art={GESTURE_SCENES[g]} title={t(`gesture.${g}`)} text={t(`gesture.${g}.how`)} />
          ))}
        </div>}
        {done && gate
          ? <p className="intro-wait" role="status">{t('intro.wait', { n: gate.ready, total: gate.total })}</p>
          : <button ref={go} className="primary-btn" onClick={close}>{t(gate && !gate.go ? 'intro.seen' : 'intro.go')}</button>}
        {done && gate?.force && <button className="outline-btn" onClick={gate.force}>{t('intro.force')}</button>}
        {!hidden && (
          <label className="intro-skip">
            <input type="checkbox" checked={skip} onChange={(e) => { setSkip(e.target.checked); localStorage.setItem(introKey(slug), e.target.checked ? '0' : '1'); }} />
            {t('intro.skip')}
          </label>
        )}
        {!hidden && <small>{t('intro.again')}</small>}
      </div>
    </div>
  );
}
