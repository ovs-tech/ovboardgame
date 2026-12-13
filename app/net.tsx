'use client';
// Kết nối nhiều máy: một máy mở phòng (ghế 0), máy khác vào bằng link có mã phòng và số ghế.
import { Client } from 'boardgame.io/client';
import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { netGame, roomMoves, wire } from '../lib/net-match';
import type { TurnGame } from '../lib/turn-game';
import { Fit } from './fit';
import { appUrl, Qr, SendButton } from './report';
import type { Moves } from './shell';

export interface Room {
  id: string;
  seat: number; // 0 là máy chủ phòng
  devices: number;
}

/** `?phong=mã&ghe=n&may=số` là máy khách; máy chủ phòng nhớ mã trong phiên để tải lại vẫn đúng phòng. */
export function useRoom(slug: string) {
  const key = `ovbg.${slug}.phong`;
  // undefined: chưa đọc; null: chơi một máy.
  const [room, setRoom] = useState<Room | null | undefined>(undefined);
  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const id = query.get('phong');
    const seat = Number(query.get('ghe'));
    const [own, size] = sessionStorage.getItem(key)?.split(':') ?? [];
    setRoom(id && seat > 0 ? { id, seat, devices: Number(query.get('may')) } : own ? { id: own, seat: 0, devices: Number(size) } : null);
  }, [key]);
  const open = (devices: number) => {
    const id = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => (b % 36).toString(36)).join('');
    sessionStorage.setItem(key, `${id}:${devices}`);
    setRoom({ id, seat: 0, devices });
  };
  const leave = () => {
    sessionStorage.removeItem(key);
    history.replaceState(null, '', location.pathname);
    setRoom(null);
  };
  return { room, open, leave };
}

/** Vì sao chưa vào được phòng: không thấy máy chủ phòng, hay thấy mà hai máy không nối thẳng được. */
type Stuck = 'host' | 'path' | null;

const STUCK = {
  host: 'Chưa thấy máy chủ phòng. Trên máy đó, mở lại trang phòng và giữ màn hình sáng.',
  path: 'Chưa nối được tới máy chủ phòng. Cho hai máy dùng chung một Wi-Fi, hoặc một máy bật điểm phát sóng cho máy kia vào.',
};

/**
 * Thư viện P2P không để ý khi máy chủ phòng đóng kết nối (tải lại trang, mất sóng), máy khách sẽ đứng im ở ván cũ.
 * Bám vào kết nối vừa mở để báo mất và nối lại. Một lần nối hụt nó cũng chờ mãi, nên quá hạn thì bỏ, nối lại.
 * Máy nào rớt khỏi máy chủ bắt tay (khoá màn hình, chuyển app) cũng phải đăng ký lại: máy chủ phòng rớt thì
 * không ai tìm ra phòng, máy khách rớt thì mọi lần nối sau đều báo lỗi.
 * Dựa vào ruột của @boardgame.io/p2p 0.4.4.
 */
function rejoining<T extends (opts: any) => any>(factory: T, onStuck: (why: Stuck) => void, onOk: () => void): T {
  return ((opts: unknown) => {
    const transport = factory(opts);
    let timer: ReturnType<typeof setTimeout> | undefined;
    let missing = false; // máy chủ bắt tay bảo không có phòng này

    const open = transport.connect.bind(transport);
    transport.connect = () => {
      open();
      const peer = transport.peer;
      peer.on('disconnected', () => setTimeout(() => peer.disconnected && !peer.destroyed && peer.reconnect(), 2000));
      if (transport.isHost) {
        peer.on('open', onOk);
        // Đăng ký sau thư viện nên chạy sau nó; thư viện gọi `send` lúc gửi nên vẫn đi qua bản bọc này.
        peer.on('connection', (link: { send: (data: unknown) => void }) => {
          const send = link.send.bind(link);
          link.send = (data) => send(wire(data));
        });
      } else {
        peer.on('error', (e: { type: string }) => {
          if (e.type !== 'peer-unavailable') return;
          missing = true;
          clearTimeout(timer);
          onStuck('host');
        });
      }
    };

    const connect = transport.connectToHost.bind(transport);
    transport.connectToHost = () => {
      clearTimeout(timer);
      const peer = transport.peer;
      // Đăng ký lại trước đã; đăng ký xong thì thư viện tự gọi lại hàm này.
      if (peer?.destroyed) return transport.reconnect();
      if (peer?.disconnected) return peer.reconnect();
      missing = false;
      connect();
      const link = transport.peer?.connections[transport.hostID]?.at(-1);
      if (!link) return;
      let opened = false;
      timer = setTimeout(() => {
        if (!transport.peer || missing) return;
        onStuck('path');
        link.close();
        transport.connectToHost();
      }, 12000);
      link.once('open', () => {
        opened = true;
        clearTimeout(timer);
        onStuck(null);
        onOk();
      });
      link.once('close', () => {
        if (!opened || !transport.peer) return; // chưa nối được thì hẹn giờ lo; không còn peer là chính mình rời phòng
        transport.setConnectionStatus(false);
        setTimeout(() => transport.peer && transport.connectToHost(), 2000);
      });
    };

    const disconnect = transport.disconnect.bind(transport);
    transport.disconnect = () => {
      clearTimeout(timer);
      disconnect();
    };
    return transport;
  }) as T;
}

/** Phần của ctx mà giao diện cần khi State không tự giữ lượt. */
export interface Meta {
  turn: number;
  version: number;
}

function NetMatch<S extends Record<string, unknown>>({ game, setupData, devices, room, children }: {
  game: TurnGame<S>;
  setupData?: unknown;
  devices: number;
  room: Room;
  children: (state: S, moves: Moves, joined: boolean[], meta: Meta) => ReactNode;
}) {
  const [snapshot, setSnapshot] = useState<{ state: S; moves: Moves; joined: boolean[]; online: boolean; meta: Meta } | null>(null);
  const [error, setError] = useState('');
  const [stuck, setStuck] = useState<Stuck>(null);

  useEffect(() => {
    let stopped = false;
    let stop = () => {};
    // Nạp lúc chạy: thư viện P2P chỉ dùng được trong trình duyệt.
    import('@boardgame.io/p2p').then(({ P2P }) => {
      if (stopped) return;
      const client = Client<S>({
        game: netGame(game, setupData),
        numPlayers: devices,
        matchID: room.id,
        playerID: String(room.seat),
        multiplayer: rejoining(P2P({ isHost: room.seat === 0, onError: (e) => setError(e.message) }), setStuck, () => setError('')),
        debug: false,
      });
      const moves = roomMoves(client, game.seats); // giữ nguyên giữa các lần vẽ
      const unsubscribe = client.subscribe((s) => {
        if (!s) return;
        if (room.seat === 0 && (s.G as { waiting?: boolean }).waiting) setTimeout(() => client.moves.redeal!());
        const joined = Array.from({ length: devices }, (_, i) => !!client.matchData?.[i]?.isConnected);
        setSnapshot({ state: s.G, moves, joined, online: s.isConnected, meta: { turn: Number(s.ctx.currentPlayer), version: s._stateID } });
      });
      client.start();
      stop = () => { unsubscribe(); client.stop(); };
    }).catch((e) => setError(String(e)));
    return () => {
      stopped = true;
      stop();
    };
    // setupData đọc một lần lúc mở phòng.
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
        : children(snapshot.state, snapshot.moves, snapshot.joined, snapshot.meta)}
      {stuck && (waiting || !snapshot.online) && <p className="hint" role="status">{STUCK[stuck]}</p>}
    </>
  );
}

/** Màn hình trong phòng: nút rời phòng, máy chủ phòng mời từng người một, rồi tới bàn. */
export function RoomScreen<S extends Record<string, unknown>>({ game, setupData, room, leave, guests, note, children }: {
  game: TurnGame<S>;
  setupData?: unknown;
  room: Room;
  leave: () => void;
  /** Các máy cần mời, ghế 1 trở đi. */
  guests: string[];
  /** Dòng nhắc trên máy khách. */
  note?: string;
  children: (state: S, moves: Moves, meta: Meta) => ReactNode;
}) {
  const [invite, setInvite] = useState(true);
  return (
    <main className="screen game">
      <header style={{ display: 'flex', justifyContent: 'space-between', gap: 24 }}>
        <button className="link" onClick={() => { if (confirm(room.seat ? 'Rời phòng?' : 'Đóng phòng? Ván đang chơi sẽ mất.')) leave(); }}>
          {room.seat ? 'Rời phòng' : 'Đóng phòng'}
        </button>
        <Link href="/" className="back">Cất hộp</Link>
      </header>
      {room.seat > 0 && note && <p className="hint">{note}</p>}
      <Fit>
      <NetMatch game={game} setupData={setupData} devices={room.devices} room={room}>
        {(state, moves, joined, meta) => {
          const next = guests.findIndex((_, i) => !joined[i + 1]);
          const url = appUrl(`/${game.name}/?phong=${room.id}&ghe=${next + 1}&may=${room.devices}`);
          return (
            <>
              {room.seat === 0 && next >= 0 && (
                <>
                  <button className="link" aria-expanded={invite} onClick={() => setInvite(!invite)}>
                    Đã vào {guests.filter((_, i) => joined[i + 1]).length}/{guests.length} · còn chờ {guests[next]}
                  </button>
                  {invite && (
                    <div>
                      <Qr url={url} caption={`${guests[next]} quét`} />
                      <SendButton label="Gửi link" text={`Vào phòng, bạn là ${guests[next]}`} url={url} />
                    </div>
                  )}
                </>
              )}
              {children(state, moves, meta)}
            </>
          );
        }}
      </NetMatch>
      </Fit>
    </main>
  );
}
