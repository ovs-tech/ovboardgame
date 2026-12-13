'use client';
// Kết nối nhiều máy: một máy mở phòng (ghế 0), máy khác vào bằng link có mã phòng và số ghế.
import { Client } from 'boardgame.io/client';
import { useEffect, useState, type ReactNode } from 'react';
import { netGame } from '../lib/net-match';
import type { TurnGame } from '../lib/turn-game';
import type { Moves } from './shell';

export interface Room {
  id: string;
  seat: number; // 0 là máy chủ phòng
}

/** `?phong=mã&ghe=n` là máy khách; máy chủ phòng nhớ mã trong phiên để tải lại vẫn đúng phòng. */
export function useRoom(slug: string) {
  const key = `ovbg.${slug}.phong`;
  // undefined: chưa đọc; null: chơi một máy.
  const [room, setRoom] = useState<Room | null | undefined>(undefined);
  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const id = query.get('phong');
    const seat = Number(query.get('ghe'));
    const own = sessionStorage.getItem(key);
    setRoom(id && seat > 0 ? { id, seat } : own ? { id: own, seat: 0 } : null);
  }, [key]);
  const open = () => {
    const id = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => (b % 36).toString(36)).join('');
    sessionStorage.setItem(key, id);
    setRoom({ id, seat: 0 });
  };
  const leave = () => {
    sessionStorage.removeItem(key);
    history.replaceState(null, '', location.pathname);
    setRoom(null);
  };
  return { room, open, leave };
}

/**
 * Thư viện P2P không để ý khi máy chủ phòng đóng kết nối (tải lại trang, mất sóng), máy khách sẽ đứng im ở ván cũ.
 * Bám vào kết nối vừa mở để báo mất và nối lại. Dựa vào ruột của @boardgame.io/p2p 0.4.4.
 */
function rejoining<T extends (opts: any) => any>(factory: T): T {
  return ((opts: unknown) => {
    const transport = factory(opts);
    const connect = transport.connectToHost.bind(transport);
    transport.connectToHost = () => {
      connect();
      const link = transport.peer?.connections[transport.hostID]?.at(-1);
      link?.once('close', () => {
        if (!transport.peer) return; // chính mình rời phòng
        transport.setConnectionStatus(false);
        setTimeout(() => transport.peer && transport.connectToHost(), 2000);
      });
    };
    return transport;
  }) as T;
}

export function NetMatch<S extends Record<string, unknown>>({ game, devices, room, children }: {
  game: TurnGame<S>;
  devices: number;
  room: Room;
  children: (state: S, moves: Moves, joined: boolean[]) => ReactNode;
}) {
  const [snapshot, setSnapshot] = useState<{ state: S; moves: Moves; joined: boolean[]; online: boolean } | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let stopped = false;
    let stop = () => {};
    // Nạp lúc chạy: thư viện P2P chỉ dùng được trong trình duyệt.
    import('@boardgame.io/p2p').then(({ P2P }) => {
      if (stopped) return;
      const client = Client<S>({
        game: netGame(game),
        numPlayers: devices,
        matchID: room.id,
        playerID: String(room.seat),
        multiplayer: rejoining(P2P({ isHost: room.seat === 0, onError: (e) => setError(e.message) })),
        debug: false,
      });
      const unsubscribe = client.subscribe((s) => {
        if (!s) return;
        if (room.seat === 0 && (s.G as { waiting?: boolean }).waiting) setTimeout(() => client.moves.redeal!());
        const joined = Array.from({ length: devices }, (_, i) => !!client.matchData?.[i]?.isConnected);
        setSnapshot({ state: s.G, moves: client.moves as Moves, joined, online: s.isConnected });
      });
      client.start();
      stop = () => { unsubscribe(); client.stop(); };
    }).catch((e) => setError(String(e)));
    return () => {
      stopped = true;
      stop();
    };
  }, [game, devices, room.id, room.seat]);

  // Máy chủ phòng khoá màn hình là mất kết nối cả bàn.
  useEffect(() => {
    if (room.seat !== 0 || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    const keep = () => { navigator.wakeLock.request('screen').then((l) => { lock = l; }).catch(() => {}); };
    keep();
    document.addEventListener('visibilitychange', keep);
    return () => {
      document.removeEventListener('visibilitychange', keep);
      lock?.release();
    };
  }, [room.seat]);

  const waiting = !snapshot || (snapshot.state as { waiting?: boolean }).waiting;
  return (
    <>
      {error && <p className="status" role="alert">Không nối được: {error}</p>}
      {waiting ? <p className="status">Đang nối vào phòng…</p>
        : !snapshot.online ? <p className="status">Mất kết nối với phòng, đang nối lại…</p>
        : children(snapshot.state, snapshot.moves, snapshot.joined)}
    </>
  );
}
