'use client';
// Mặt sau hộp (chọn số người), tờ hướng dẫn và khung bàn chơi. Dùng cho mọi game.
import Link from 'next/link';
import { useContext, useEffect, useState, type ReactNode } from 'react';
import { isMuted, setMuted, unlockAudio } from '../lib/feedback';
<<<<<<< HEAD
import { Thanks } from './community';
=======
import { Thinking } from './bot';
import { OpenBox, still } from './box-fx';
import { Cover } from './covers';
import { CardDocs } from './card-info';
import { Guide } from './guide';
import { Fit } from './fit';
import { LogSlot } from './log';
import { PauseMenu, setPaused } from './pause';
>>>>>>> origin/main
import { SEATS_KEY, type GameInfo } from './games';
import { Celebrate } from './skin-fx';

export function Chips<T extends string | number | boolean>({ label, value, options, onChange }: {
  label: string;
  value: T;
  options: [string, T][];
  onChange: (value: T) => void;
}) {
  return (
    <div className="choice" role="group" aria-label={label}>
      <h3>{label}</h3>
      <div className="chips">
        {options.map(([text, v]) => (
          <button key={text} className="chip" aria-pressed={v === value} onClick={() => onChange(v)}>{text}</button>
        ))}
      </div>
    </div>
  );
}

export interface Seating {
  players: number;
  bots: number;
}

/** Mặt sau hộp: giới thiệu, mấy người, kiểu chơi, tờ hướng dẫn, mở hộp. */
export function BoxBack({ info, players, mode, how, house, onOpen, onRoom, roomLabel }: {
  info: GameInfo;
  players: number[];
  /** Kiểu chơi, tuỳ theo số người là người thật. */
  mode?: (humans: number, players: number) => ReactNode;
  how: string[];
  house?: ReactNode;
  onOpen: (seating: Seating) => void;
  /** Cho chơi mỗi người một máy. */
  onRoom?: (players: number) => void;
  /** Dòng dưới nút chơi nhiều máy. */
  roomLabel?: string;
}) {
  const max = Math.max(...players);
  const [solo, setSolo] = useState(false);
  const [count, setCount] = useState(Math.max(Math.min(...players), Math.min(max, 4)));
  const bots = info.bots !== false;
  const [friendBots, setFriendBots] = useState(0);
  const [soloBots, setSoloBots] = useState(Math.max(Math.min(max - 1, 3), Math.min(...players) - 1));
  const [guide, setGuide] = useState(false);
  const docs = useContext(CardDocs);

  // Lấy sẵn số người đã chọn ngoài kệ.
  useEffect(() => {
    const n = Number(localStorage.getItem(SEATS_KEY));
    if (n === 1 && bots) setSolo(true);
    else if (players.includes(n)) setCount(n);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const seating = solo ? { players: soloBots + 1, bots: soloBots } : { players: count, bots: Math.min(friendBots, count - 1) };
  const [unboxing, setUnboxing] = useState(false);
  const open = () => {
    unlockAudio();
    if (still()) onOpen(seating);
    else { setGuide(false); setUnboxing(true); }
  };

  return (
    <main className="screen back-screen">
      <Link href="/" className="back">← Cất lại lên kệ</Link>
      <div className="box-back" style={{ '--box': info.color } as React.CSSProperties}>
        <div className="box-head">
          <Cover slug={info.slug} className="box-thumb" />
          <div>
            <h1>{info.name}</h1>
            <p>{info.about}<br />Ván dài khoảng {info.time}.</p>
          </div>
          <button className="note-card" onClick={() => setGuide(true)}>
            Tờ hướng dẫn<small>{house ? 'Luật chơi và luật nhà' : docs ? 'Luật chơi và từng lá' : 'Luật chơi'}</small>
          </button>
        </div>
        <Chips label="Mấy người?" value={solo ? 1 : count}
          options={[...(bots ? [['1 + máy', 1] as [string, number]] : []), ...players.filter((n) => n > 1).map((n): [string, number] => [String(n), n])]}
          onChange={(n) => { setSolo(n === 1); if (n > 1) setCount(n); }} />
        {solo ? (max > 2 && (
          <Chips label="Mấy máy cùng chơi?" value={soloBots}
            options={Array.from({ length: max - 1 }, (_, i): [string, number] => [String(i + 1), i + 1]).filter(([, n]) => n + 1 >= Math.min(...players))}
            onChange={setSoloBots} />
        )) : bots && (
          <Chips label="Máy chơi thay mấy người?" value={seating.bots}
            options={Array.from({ length: count }, (_, i): [string, number] => [i ? String(i) : 'Không', i])}
            onChange={setFriendBots} />
        )}
<<<<<<< HEAD
        {mode?.(seating.players - seating.bots)}
        <button className="primary-btn open" onClick={open}>Mở hộp</button>
        <Thanks text="Game còn đang làm dần, góp ý giúp mình nhé." />
=======
        {mode?.(seating.players - seating.bots, seating.players)}
        <div className="open-row">
          {onRoom && (
            <button className="primary-btn open many" disabled={seating.bots > 0} onClick={() => { unlockAudio(); onRoom(seating.players); }}>
              Chơi nhiều máy
              <small>{seating.bots > 0 ? 'khi không có máy chơi thay' : roomLabel ?? `${seating.players} người, mỗi người một máy`}</small>
            </button>
          )}
          <button className="primary-btn open" onClick={open}>Mở hộp<small>chơi trên máy này</small></button>
        </div>
>>>>>>> origin/main
      </div>
      {guide && <Guide title={info.name} how={how} house={house} onClose={() => setGuide(false)} action={{ label: 'Bày bàn', run: open }} />}
      {unboxing && <OpenBox slug={info.slug} onDone={() => onOpen(seating)} />}
    </main>
  );
}

/** Khung lúc đang chơi: một thanh mỏng với nút menu và dòng nhật ký, còn lại dành cho bàn. */
export function Frame({ title, how, over, onNew, room, items, foot, children }: {
  title: string;
  how: string[];
  over: boolean;
  onNew?: () => void;
  room?: boolean;
  /** Mục thêm trong menu; gọi `close` để đóng menu. */
  items?: (close: () => void) => ReactNode;
  /** Nằm dưới bàn, ngoài phần thu nhỏ. */
  foot?: ReactNode;
  children: ReactNode;
}) {
  const [muted, setMutedState] = useState(false);
  useEffect(() => setMutedState(isMuted()), []);
  const [guide, setGuide] = useState(false);
  const [menu, setMenu] = useState(false);
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);
  useEffect(() => {
    setPaused(!room && (menu || guide));
    return () => setPaused(false);
  }, [menu, guide, room]);
  return (
    <main className="screen game" onPointerDown={unlockAudio}>
<<<<<<< HEAD
      <header>
        <button className="link" onClick={() => { if (over || confirm('Bỏ ván đang chơi?')) onNew(); }}>Ván mới</button>
        <Link href="/" className="back">Cất hộp</Link>
        <button className="link" aria-label={muted ? 'Bật tiếng' : 'Tắt tiếng'}
          onClick={() => { setMuted(!muted); setMutedState(!muted); }}>
          {muted ? '🔇' : '🔊'}
        </button>
      </header>
      {children}
      {over && <Thanks text="Ván vui chứ?" />}
      <button className="guide-tab" onClick={() => setGuide(true)}>Tờ hướng dẫn</button>
=======
      <div className="topbar">
        <button className="menu-btn" aria-label="Menu" aria-haspopup="dialog" onClick={() => setMenu(true)}>☰</button>
        <div className="log-slot" ref={setSlot} />
        {/* Game không có nhật ký thì chỗ giữa ghi tên game. */}
        <span className="topbar-title">{title}</span>
      </div>
      <LogSlot.Provider value={slot}>
        <Fit>{children}</Fit>
      </LogSlot.Provider>
      {foot}
      <Thinking />
      {over && <Celebrate />}
      {menu && !guide && (
        <PauseMenu title={title} over={over} muted={muted} room={room} extra={items?.(() => setMenu(false))}
          onMute={() => { setMuted(!muted); setMutedState(!muted); }}
          onGuide={() => setGuide(true)}
          onNew={onNew && (() => { setMenu(false); onNew(); })}
          onClose={() => setMenu(false)} />
      )}
>>>>>>> origin/main
      {guide && <Guide title={title} how={how} onClose={() => setGuide(false)} />}
    </main>
  );
}
