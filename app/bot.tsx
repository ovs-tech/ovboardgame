'use client';
// Cho máy đi. Dùng cho mọi game.
import { tr } from '../lib/i18n';
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import type { Brain, BotMove } from '../lib/bot';
import { usePaused } from './pause';

export const botsOf = (match: { setupData?: unknown }) => (match.setupData as { bots?: number } | undefined)?.bots ?? 0;

// Máy đang nghĩ bao lâu (ms), 0 là không. Để khung bàn chơi hiện cho người xem, game không phải truyền gì.
let thinking = { ms: 0, id: 0 };
const watchers = new Set<() => void>();
const think = (ms: number) => {
  thinking = { ms, id: thinking.id + 1 };
  watchers.forEach((w) => w());
};
const subscribe = (w: () => void) => { watchers.add(w); return () => { watchers.delete(w); }; };
const IDLE = { ms: 0, id: 0 };

// Đang tới lượt máy: khung bàn dùng để phủ xám, người xem khỏi nhầm với bàn của người chơi.
let botTurn = false;
let clearTimer: ReturnType<typeof setTimeout> | undefined;
const turnWatchers = new Set<() => void>();
const setBotTurn = (on: boolean) => {
  if (on === botTurn) return;
  botTurn = on;
  turnWatchers.forEach((w) => w());
};
const subscribeTurn = (w: () => void) => { turnWatchers.add(w); return () => { turnWatchers.delete(w); }; };
/** Máy đang giữ lượt. */
export const useBotTurn = () => useSyncExternalStore(subscribeTurn, () => botTurn, () => false);

/** `active`: đang tới lúc máy đi. Máy "nghĩ" một lúc sau mỗi thay đổi của `state` cho người xem kịp. */
export function useBot(active: boolean, act: () => void, state: unknown, secret = false) {
  const paused = usePaused();
  const key = active && !paused ? JSON.stringify(state) : '';
  // Gọi bản act của lần render mới nhất: client.moves đổi sau khi máy chuyển sang người đang có lượt,
  // bản cũ sẽ đi nhân danh người trước và bị từ chối.
  const latest = useRef(act);
  useEffect(() => { latest.current = act; });
  // Tắt chậm một nhịp: giữa hai nước của máy (hoạt cảnh, xúc xắc) `active` rớt ngắn, đừng để bàn nháy.
  // Nước kín (`secret`) không phủ xám: bàn đổi màu là lộ vai đó do máy giữ.
  useEffect(() => {
    if (!active || secret) return;
    clearTimeout(clearTimer);
    setBotTurn(true);
    return () => {
      clearTimer = setTimeout(() => setBotTurn(false), 400);
    };
  }, [active, secret]);
  useEffect(() => {
    if (!key) return;
    // Không đều nhau thì đỡ giống máy.
    const ms = secret ? 4000 + Math.round(Math.random() * 4000) : 1500 + Math.round(Math.random() * 900);
    if (!secret) think(ms);
    const timer = setTimeout(() => {
      think(0);
      latest.current();
    }, ms);
    return () => {
      clearTimeout(timer);
      think(0);
    };
  }, [key]);
}

type Moves = Record<string, (...args: unknown[]) => void>;

/**
 * Cho máy đi theo `brain` của game, ở một máy hay trong phòng (trong phòng chỉ máy chủ có `isBot` thật).
 * `hold`: game đang diễn hoạt cảnh, máy đợi. `run`: game muốn tự diễn nước đó (xúc xắc), mặc định gọi thẳng `moves`.
 * `secret`: nước kín (đêm ma sói): chờ 4–8 giây như người dậy đêm và không báo "Máy đang tính", để không lộ vai nào là máy.
 */
export function useBrain<S>(brain: Brain<S>, state: S, moves: Moves, isBot: (seat: number) => boolean, hold = false, run?: (move: BotMove) => void, secret = false) {
  const next = brain(state, isBot);
  useBot(next !== null && !hold, () => (run ?? ((m) => moves[m[0]]!(...m.slice(1))))(next!), state, secret);
}

export function Thinking() {
  const { ms, id } = useSyncExternalStore(subscribe, () => thinking, () => IDLE);
  if (!ms) return null;
  return (
    <div className="thinking" key={id} role="status" style={{ '--ms': `${ms}ms` } as CSSProperties}>{tr('Máy đang tính')}<span className="dots" aria-hidden><i>.</i><i>.</i><i>.</i></span>
      <span className="thinking-bar" />
    </div>
  );
}

/** Băng chuyển lượt: lướt qua giữa màn hình mỗi khi `text` đổi. */
export function TurnBanner({ text }: { text: string }) {
  const [shown, setShown] = useState<string | null>(null);
  useEffect(() => {
    setShown(text);
    const timer = setTimeout(() => setShown(null), 1300);
    return () => clearTimeout(timer);
  }, [text]);
  return shown ? <div className="turn-banner" key={shown} aria-hidden>{shown}</div> : null;
}
