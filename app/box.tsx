'use client';
// Mặt sau hộp (chọn số người), tờ hướng dẫn và khung bàn chơi. Dùng cho mọi game.
import Link from 'next/link';
import { useContext, useEffect, useState, type ReactNode } from 'react';
import { isMuted, setMuted, unlockAudio } from '../lib/feedback';
import { Thanks } from './community';
import { localGame } from '../lib/i18n';
import { useLang, useT } from '../lib/i18n/react';
import { Thinking } from './bot';
import { modeOf, type Mode } from '../lib/controls/controls';
import { Intro, introOn, ModeIcon, ModeLine, type Gate } from './controls';
import { OpenBox, still } from './box-fx';
import { Cover } from './covers';
import { CardDocs } from './card-info';
import { Guide } from './guide';
import { Fit } from './fit';
import { LogSlot } from './log';
import { PauseMenu, setPaused } from './pause';
import { useLeaveTable } from './session-report';
import { GameSheet, type Report } from './game-report';
import { SEATS_KEY, type GameInfo } from './games';
import { Celebrate } from './skin-fx';
import { sceneBackground } from '../lib/scene/scenes';

export function Chips<T extends string | number | boolean>({ label, value, options, onChange }: {
  label: string;
  value: T;
  /** Phần thứ ba: icon đứng trước chữ. */
  options: [string, T, ReactNode?][];
  onChange: (value: T) => void;
}) {
  return (
    <div className="choice" role="group" aria-label={label}>
      <h3>{label}</h3>
      <div className="chips">
        {options.map(([text, v, icon]) => (
          <button key={text} className="chip" aria-pressed={v === value} onClick={() => onChange(v)}>{icon}{text}</button>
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
export function BoxBack({ info, players, mode, how, house, onOpen, onRoom, roomBots, roomLabel }: {
  info: GameInfo;
  players: number[];
  /** Kiểu chơi, tuỳ theo số người là người thật. */
  mode?: (humans: number, players: number) => ReactNode;
  how: string[];
  house?: ReactNode;
  onOpen: (seating: Seating) => void;
  /** Cho chơi mỗi người một máy. */
  onRoom?: (players: number, bots: number) => void;
  /** Phòng nhiều máy dùng được cùng máy chơi thay. */
  roomBots?: boolean;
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
  const t = useT();
  const local = localGame(useLang(), info);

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
      <Link href="/" className="back">{t('box.shelf')}</Link>
      <div className="box-back" style={{ '--box': info.color } as React.CSSProperties}>
        <div className="box-head">
          <Cover slug={info.slug} className="box-thumb" />
          <div>
            <h1>{local.name}</h1>
            <p>{local.about}<br />{t('box.length', { time: local.time })}</p>
          </div>
          <button className="note-card" onClick={() => setGuide(true)}>
            {t('box.guide')}<small>{t(house ? 'box.guide.house' : docs ? 'box.guide.cards' : 'box.guide.rules')}</small>
          </button>
        </div>
        <Chips label={t('box.players')} value={solo ? 1 : count}
          options={[...(bots ? [[t('box.solo'), 1] as [string, number]] : []), ...players.filter((n) => n > 1).map((n): [string, number] => [String(n), n])]}
          onChange={(n) => { setSolo(n === 1); if (n > 1) setCount(n); }} />
        {solo ? (max > 2 && (
          <Chips label={t('box.botCount')} value={soloBots}
            options={Array.from({ length: max - 1 }, (_, i): [string, number] => [String(i + 1), i + 1]).filter(([, n]) => n + 1 >= Math.min(...players))}
            onChange={setSoloBots} />
        )) : bots && (
          <Chips label={t('box.botFor')} value={seating.bots}
            options={Array.from({ length: count }, (_, i): [string, number] => [i ? String(i) : t('box.none'), i])}
            onChange={setFriendBots} />
        )}
        {mode ? mode(seating.players - seating.bots, seating.players)
          : <ModeLine mode={modeOf(info.slug, { humans: seating.players - seating.bots })} />}
        <div className="open-row">
          {onRoom && (
            <button className="primary-btn open many" disabled={seating.bots > 0 && !roomBots} onClick={() => { unlockAudio(); onRoom(seating.players, seating.bots); }}>
              <span><ModeIcon mode="rooms" />{t('box.rooms')}</span>
              <small>{seating.bots > 0 ? (roomBots ? t('box.roomsWithBots', { n: seating.players - seating.bots, b: seating.bots }) : t('box.roomsBots')) : roomLabel ?? t('box.roomsDefault', { n: seating.players })}</small>
            </button>
          )}
          <button className="primary-btn open" onClick={open}>{t('box.open')}<small>{t('box.openSub')}</small></button>
        </div>
        <Thanks text="Game còn đang làm dần, góp ý giúp mình nhé." />
      </div>
      {guide && <Guide title={local.name} how={how} house={house} onClose={() => setGuide(false)} action={{ label: t('box.setup'), run: open }} />}
      {unboxing && <OpenBox slug={info.slug} onDone={() => onOpen(seating)} />}
    </main>
  );
}

/** Khung lúc đang chơi: một thanh mỏng với nút menu và dòng nhật ký, còn lại dành cho bàn. */
export function Frame({ slug, title, how, over, report, onNew, room, controls, gate, items, foot, children }: {
  /** Chọn cảnh nền của bàn. */
  slug: string;
  title: string;
  /** Có thì lúc vào bàn hiện hoạt hoạ hướng dẫn điều khiển (một lần cho mỗi lần vào). */
  controls?: { slug: string; mode: Mode };
  /** Trong phòng: cả phòng xem xong mới chơi. */
  gate?: Gate;
  how: string[];
  over: boolean;
  /** Biên bản khi xong ván. */
  report?: Report | null;
  onNew?: () => void;
  room?: boolean;
  /** Mục thêm trong menu; gọi `close` để đóng menu. */
  items?: (close: () => void) => ReactNode;
  /** Nằm dưới bàn, ngoài phần thu nhỏ. */
  foot?: ReactNode;
  children: ReactNode;
}) {
  const t = useT();
  const table = useLeaveTable();
  const [muted, setMutedState] = useState(false);
  useEffect(() => setMutedState(isMuted()), []);
  const [guide, setGuide] = useState(false);
  const [menu, setMenu] = useState(false);
  const [review, setReview] = useState(false); // xem lại hướng dẫn điều khiển từ menu
  const [off, setOff] = useState(false); // vào bàn mà hướng dẫn đang ẩn
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);
  // null: chưa tới lúc; 'open': đang xem; 'done': máy này xem xong. Tắt trong cài đặt thì xong ngay.
  const [intro, setIntro] = useState<'open' | 'done' | null>(null);
  const ready = !!controls;
  useEffect(() => {
    if (!ready || intro) return;
    const on = introOn(controls!.slug);
    setOff(!on);
    setIntro(on ? 'open' : 'done');
  }, [ready, intro]); // eslint-disable-line react-hooks/exhaustive-deps
  const done = intro === 'done';
  useEffect(() => { if (done) gate?.done(); }, [done]); // eslint-disable-line react-hooks/exhaustive-deps
  // Trong phòng còn đợi máy khác thì bảng vẫn mở, kể cả máy đã xem xong.
  const showIntro = !!controls && (intro === 'open' || (done && !!gate && !gate.go));
  useEffect(() => {
    setPaused(showIntro || (!room && (menu || guide || review)));
    return () => setPaused(false);
  }, [menu, guide, review, showIntro, room]);
  return (
    <main className="screen game" data-game={slug} onPointerDown={unlockAudio}>
      <div className="scene" aria-hidden style={{ background: sceneBackground(slug) }} />
      <div className="topbar">
        <button className="menu-btn" aria-label={t('game.menu')} aria-haspopup="dialog" onClick={() => setMenu(true)}>☰</button>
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
      {over && <Thanks text="Ván vui chứ?" />}
      {report && <GameSheet game={title} report={report} />}
      {menu && !guide && (
        <PauseMenu slug={slug} title={title} over={over} muted={muted} room={room}
          extra={<>
            {controls && <button className="pause-item" onClick={() => { setMenu(false); setReview(true); }}>🎮 {t('pause.controls')}</button>}
            {items?.(() => setMenu(false))}
          </>}
          onMute={() => { setMuted(!muted); setMutedState(!muted); }}
          onGuide={() => setGuide(true)}
          // Trong phòng "ván mới" là chơi tiếp cùng bàn, không phải dọn bàn.
          onNew={onNew && (() => { setMenu(false); if (room) onNew(); else table.ask(onNew); })}
          onClose={() => setMenu(false)} />
      )}
      {guide && <Guide title={title} how={how} onClose={() => setGuide(false)} />}
      {table.sheet}
      {showIntro && <Intro {...controls!} gate={gate} done={done} hidden={off} close={() => setIntro('done')} />}
      {review && !showIntro && controls && <Intro {...controls} done={false} hidden={false} close={() => setReview(false)} />}
    </main>
  );
}
