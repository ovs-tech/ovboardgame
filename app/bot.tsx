'use client';
// Cho máy đi. Dùng cho mọi game.
import { tr } from '../lib/i18n';
import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import type { Brain, BotMove } from '../lib/bot';
import { usePaused } from './pause';

export const botsOf = (match: { setupData?: unknown }) => (match.setupData as { bots?: number } | undefined)?.bots ?? 0;

/** Trong phòng chưa bắt đầu (còn thiếu người, còn máy đang xem hướng dẫn) thì máy đợi. */
export const BotHold = createContext(false);

// Máy đang nghĩ bao lâu (ms), 0 là không. Để khung bàn chơi hiện cho người xem, game không phải truyền gì.
let thinking = { ms: 0, id: 0 };
const watchers = new Set<() => void>();
const think = (ms: number) => {
  thinking = { ms, id: thinking.id + 1 };
  watchers.forEach((w) => w());
};
const subscribe = (w: () => void) => { watchers.add(w); return () => { watchers.delete(w); }; };
const IDLE = { ms: 0, id: 0 };

/** Đợi các hiệu ứng đang chạy (lá bay, quân nhảy) xong; quá 3 giây thì thôi đợi. */
const settled = () => Promise.race([
  Promise.allSettled(document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity).map((a) => a.finished)),
  new Promise((done) => setTimeout(done, 3000)),
]);

/** `active`: đang tới lúc máy đi. Máy "nghĩ" một lúc sau mỗi thay đổi của `state` cho người xem kịp. */
export function useBot(active: boolean, act: () => void, state: unknown, secret = false) {
  const paused = usePaused();
  const hold = useContext(BotHold);
  const key = active && !paused && !hold ? JSON.stringify(state) : '';
  // Gọi bản act của lần render mới nhất: client.moves đổi sau khi máy chuyển sang người đang có lượt,
  // bản cũ sẽ đi nhân danh người trước và bị từ chối.
  const latest = useRef(act);
  useEffect(() => { latest.current = act; });
  useEffect(() => {
    if (!key) return;
    // Không đều nhau thì đỡ giống máy.
    const ms = secret ? 4000 + Math.round(Math.random() * 4000) : 1500 + Math.round(Math.random() * 900);
    let timer: ReturnType<typeof setTimeout> | undefined;
    let gone = false;
    // Hiệu ứng của game phải bắt đầu trong useLayoutEffect thì mới kịp được đợi ở đây.
    void settled().then(() => {
      if (gone) return;
      if (!secret) think(ms);
      timer = setTimeout(() => {
        think(0);
        latest.current();
      }, ms);
    });
    return () => {
      gone = true;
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

/** Băng chuyển lượt: pill nhỏ lướt qua ở mép trên mỗi khi `text` đổi, không che bàn. */
export function TurnBanner({ text }: { text: string }) {
  const [shown, setShown] = useState<string | null>(null);
  useEffect(() => {
    setShown(text);
    const timer = setTimeout(() => setShown(null), 1300);
    return () => clearTimeout(timer);
  }, [text]);
  return shown ? <div className="turn-banner" key={shown} aria-hidden>{shown}</div> : null;
}
