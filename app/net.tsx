'use client';
// Kết nối nhiều máy: một máy mở phòng (ghế 0), máy khác vào bằng link có mã phòng và số ghế.
import { t, tr } from '../lib/i18n';
import { Client } from 'boardgame.io/client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { modeOf } from '../lib/controls/controls';
import { botName, NAME_KEY, onName, setNames, who } from '../lib/names';
import { mergeViews, netGame, roomMoves, wire } from '../lib/net-match';
import { createSide, type Lobby, type Side } from '../lib/room-side';
import { peerServer } from '../lib/peer-server/peer-server';
import type { TurnGame } from '../lib/turn-game';
import { DebugPanel, log, report, useDebug, watchLink } from './debug';
import { BotHold } from './bot';
import { Frame } from './box';
import { askLocalNet, queryLocalNet, type PermState } from '../lib/net-perm/net-perm';
import { ErrorPopup, HelpLayer } from './error-popup';
import type { Topic } from './help';
import { reportOf } from './game-report';
import { LuotContext, useLeaveTable } from './session-report';
import { addRound, roundOf } from '../lib/result/session';
import { gameInfo } from './games';
import { appUrl, useFinish } from './report';
import { NameField, RoomMenu } from './room-menu';
import type { Moves } from './shell';

export interface Room {
  id: string;
  seat: number; // 0 là máy chủ phòng
  devices: number; // số máy có người; các ghế sau đó là máy chơi thay
  bots: number;
}

/** `?phong=mã&ghe=n&may=số&bot=số` là máy khách; máy chủ phòng nhớ mã trong phiên để tải lại vẫn đúng phòng. */
export function useRoom(slug: string) {
  const key = `ovbg.${slug}.phong`;
  // undefined: chưa đọc; null: chơi một máy.
  const [room, setRoom] = useState<Room | null | undefined>(undefined);
  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const id = query.get('phong');
    const seat = Number(query.get('ghe'));
    const [own, size, bots] = sessionStorage.getItem(key)?.split(':') ?? [];
    setRoom(id && seat > 0
      ? { id, seat, devices: Number(query.get('may')), bots: Number(query.get('bot')) || 0 }
      : own ? { id: own, seat: 0, devices: Number(size), bots: Number(bots) || 0 } : null);
  }, [key]);
  const open = (devices: number, bots = 0) => {
    const id = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => (b % 36).toString(36)).join('');
    sessionStorage.setItem(key, `${id}:${devices}:${bots}`);
    setRoom({ id, seat: 0, devices, bots });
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
  host: tr('Chưa thấy máy chủ phòng. Trên máy đó, mở lại trang phòng và giữ màn hình sáng.'),
  path: tr('Chưa nối được tới máy chủ phòng. Cho hai máy dùng chung một Wi-Fi, hoặc một máy bật điểm phát sóng cho máy kia vào.'),
};

/**
 * Thư viện P2P không để ý khi máy chủ phòng đóng kết nối (tải lại trang, mất sóng), máy khách sẽ đứng im ở ván cũ.
 * Bám vào kết nối vừa mở để báo mất và nối lại. Một lần nối hụt nó cũng chờ mãi, nên quá hạn thì bỏ, nối lại.
 * Máy nào rớt khỏi máy chủ bắt tay (khoá màn hình, chuyển app) cũng phải đăng ký lại: máy chủ phòng rớt thì
 * không ai tìm ra phòng, máy khách rớt thì mọi lần nối sau đều báo lỗi.
 * Dựa vào ruột của @boardgame.io/p2p 0.4.4.
 */
function rejoining<T extends (opts: any) => any>(factory: T, onStuck: (why: Stuck) => void, onOk: () => void, side: Side): T {
  return ((opts: unknown) => {
    const transport = factory(opts);
    let timer: ReturnType<typeof setTimeout> | undefined;
    let missing = false; // máy chủ bắt tay bảo không có phòng này

    const open = transport.connect.bind(transport);
    transport.connect = () => {
      open();
      const peer = transport.peer;
      peer.on('open', () => log(tr('máy chủ bắt tay: đã đăng ký')));
      peer.on('error', (e: { type: string }) => log(`PeerJS: ${e.type}`));
      peer.on('disconnected', () => log(tr('máy chủ bắt tay: rớt')));
      peer.on('disconnected', () => setTimeout(() => peer.disconnected && !peer.destroyed && peer.reconnect(), 2000));
      if (transport.isHost) {
        peer.on('open', onOk);
        // Đăng ký sau thư viện nên chạy sau nó; thư viện gọi `send` lúc gửi nên vẫn đi qua bản bọc này.
        peer.on('connection', (link: any) => {
          const send = link.send.bind(link);
          link.send = (data: unknown) => send(wire(data));
          watchLink(link, tr('ghế {0}', Number(link.metadata?.playerID) + 1));
          side.accept(link);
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
      watchLink(link, tr('tới chủ phòng'));
      side.attach(link);
      let opened = false;
      timer = setTimeout(() => {
        if (!transport.peer || missing) return;
        onStuck('path');
        log(tr('quá 12 giây chưa nối được, thử lại'));
        // Đọc số liệu xong mới đóng, đóng rồi thì không còn gì để đọc.
        void report(link.peerConnection, tr('tới chủ phòng'));
        setTimeout(() => link.close(), 200);
        setTimeout(() => transport.peer && transport.connectToHost(), 300);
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

interface Roster {
  names: string[];
  live: boolean[]; // chỉ máy chủ phòng biết
  lobby: Lobby;
  side: Side;
}

function useNetMatch<S extends Record<string, unknown>>({ game, setupData, devices, bots, room, kicked, onKicked }: {
  game: TurnGame<S>;
  setupData?: unknown;
  devices: number;
  bots: number;
  room: Room;
  kicked: boolean;
  onKicked: () => void;
}) {
  const [snapshot, setSnapshot] = useState<{ state: S; moves: Moves; online: boolean; meta: Meta } | null>(null);
  const [roster, setRoster] = useState<Roster | null>(null);
  const onKick = useRef(onKicked);
  useEffect(() => { onKick.current = onKicked; });
  const [error, setError] = useState('');
  const [stuck, setStuck] = useState<Stuck>(null);

  useEffect(() => {
    if (kicked) return;
    let stopped = false;
    let stop = () => {};
    const side: Side = createSide({
      seat: room.seat,
      devices,
      bots,
      botName: (n) => botName(room.id, n - 1),
      name: localStorage.getItem(NAME_KEY) ?? '',
      onChange: (names, live, lobby) => {
        if (stopped) return;
        // Máy chủ phòng tự ghi "(máy)" sau tên ghế máy; máy khách không có `isBot` nên gắn vào tên.
        setNames(room.seat === 0 ? names : names.map((n, i) => (i >= devices && n ? n + t('game.bot') : n)));
        setRoster({ names, live, lobby, side });
      },
      onKicked: () => onKick.current(),
    });
    side.start();
    const unwatch = onName((name) => { if (name) side.rename(room.seat, name); });
    // Nạp lúc chạy: thư viện P2P chỉ dùng được trong trình duyệt.
    Promise.all([import('@boardgame.io/p2p'), peerServer()]).then(([{ P2P }, peerOptions]) => {
      if (stopped) return;
      log(`PeerJS server: ${peerOptions.host}`);
      // Máy chủ phòng có máy chơi thay thì giữ bàn thật để ghép phần các ghế máy được thấy.
      let truth: S | null = null;
      const botSeats = Array.from({ length: bots }, (_, i) => devices + i);
      const withBots = room.seat === 0 && bots > 0 && !!game.seats?.view;
      const client = Client<S>({
        game: netGame(game, setupData, withBots ? (g) => { truth = g; } : undefined),
        numPlayers: devices + bots,
        matchID: room.id,
        playerID: String(room.seat),
        multiplayer: rejoining(P2P({ isHost: room.seat === 0, peerOptions, onError: (e) => setError(e.message) }), setStuck, () => setError(''), side),
        debug: false,
      });
      const moves = roomMoves(client, game.seats, bots > 0 ? {
        is: (seat) => seat >= devices,
        // Master trong phòng không đòi chứng thực, chỉ cần ghi đúng ghế vào nước đi.
        play: (seat, name, args) => (client as any).transport.sendAction(client.getState(), {
          type: 'MAKE_MOVE', payload: { type: name, args, playerID: String(seat), credentials: undefined },
        }),
      } : undefined); // giữ nguyên giữa các lần vẽ
      const unsubscribe = client.subscribe((s) => {
        if (!s) return;
        if (room.seat === 0 && (s.G as { waiting?: boolean }).waiting) setTimeout(() => client.moves.redeal!());
        const view = game.seats!.view!;
        const state = withBots && truth && !(s.G as { waiting?: boolean }).waiting
          ? mergeViews(truth, [s.G, ...botSeats.map((seat) => view(truth!, seat))])
          : s.G;
        setSnapshot({ state, moves, online: s.isConnected, meta: { turn: Number(s.ctx.currentPlayer), version: s._stateID } });
      });
      client.start();
      stop = () => { unsubscribe(); client.stop(); };
    }).catch((e) => setError(String(e)));
    return () => {
      stopped = true;
      unwatch();
      stop();
      setNames([]); // ra khỏi phòng thì lại gọi theo số
    };
    // setupData đọc một lần lúc mở phòng.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game, devices, bots, room.id, room.seat, kicked]);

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

  const waiting = !snapshot || !!(snapshot.state as { waiting?: boolean }).waiting;
  const down = waiting || !snapshot!.online;
  return { snapshot, roster, error, stuck, waiting, down };
}

/** Màn hình trong phòng: cùng khung và menu như chơi một máy, thêm phần mời người và quản lý phòng. */
export function RoomScreen<S extends Record<string, unknown>>({ game, setupData, rules, room, leave, guests, note, children }: {
  game: TurnGame<S>;
  setupData?: unknown;
  rules: string[];
  room: Room;
  leave: () => void;
  /** Các máy cần mời, ghế 1 trở đi. */
  guests: string[];
  /** Dòng nhắc trên máy khách. */
  note?: string;
  children: (state: S, moves: Moves, meta: Meta, isBot: (seat: number) => boolean) => ReactNode;
}) {
  // null: tự mở khi còn thiếu người.
  const [menu, setMenu] = useState<boolean | null>(null);
  const [debug, toggleDebug] = useDebug();
  const [kicked, setKicked] = useState(false);
  const [help, setHelp] = useState(false); // sổ sửa lỗi mở từ menu
  const { snapshot, roster, error, stuck, waiting, down } = useNetMatch({
    game, setupData, devices: room.devices, bots: room.bots, room, kicked,
    onKicked: () => {
      history.replaceState(null, '', location.pathname); // tải lại không tự vào lại
      setKicked(true);
    },
  });
  // Mỗi loại lỗi tự bật hộp báo một lần; đóng rồi thì còn nút mở lại, nối được thì quên.
  const failure = stuck && down ? stuck : error ? 'error' : null;
  const [dismissed, setDismissed] = useState<typeof failure>(null);
  const [perm, setPerm] = useState<PermState>('unknown'); // quyền tìm máy ở gần
  // Vào phòng là xin quyền luôn, trình duyệt đã trả lời rồi thì không hỏi lại.
  useEffect(() => { void askLocalNet().then(setPerm); }, []);
  useEffect(() => { if (!down && !error) setDismissed(null); }, [down, error]);
  useEffect(() => {
    if (failure && failure !== 'host') void queryLocalNet().then(setPerm);
  }, [failure]);
  const fix: Topic = failure === 'host' ? 'host' : perm === 'granted' ? 'wifi' : 'net';
  const rename = (seat: number, name: string) => {
    if (seat === room.seat) localStorage.setItem(NAME_KEY, name.trim().slice(0, 12));
    roster!.side.rename(seat, name);
  };
  const info = gameInfo(game.name!);
  const host = room.seat === 0;
  const luot = { slug: info.slug, table: room.id, title: info.name };
  const table = useLeaveTable(luot);
  // Mỗi máy tự ghi sổ. Đọc bàn gần nhất, mất mạng rồi nối lại không bị ghi hai lần.
  useFinish(snapshot && !waiting ? !!(snapshot.state as { over?: boolean }).over : undefined, () => {
    const round = roundOf(info.slug, snapshot!.state as object, room.devices + room.bots);
    if (round) addRound(info.slug, room.id, round);
  });
  const over = !down && !!(snapshot!.state as { over?: boolean }).over;
  const joined = roster ? guests.filter((_, i) => roster.live[i + 1]).length : 0;
  const open = host && !!roster && (menu ?? joined < guests.length);
  const myName = roster && (
    <label className="name-row">{tr('Tên của bạn ')}<NameField value={roster.names[room.seat]!} label={who(room.seat)} onSave={(n) => rename(room.seat, n)} />
    </label>
  );

  if (kicked) {
    return (
      <main className="screen">
        <ErrorPopup title={t('err.kicked')} text={tr('Chủ phòng đã mời bạn ra khỏi phòng.')} action={{ label: tr('Về hộp'), run: leave }} onClose={leave} />
      </main>
    );
  }
  return (
    <LuotContext.Provider value={luot}>
    <Frame slug={info.slug} title={info.name} how={rules} over={over} room
      report={over ? reportOf(info.slug, snapshot!.state as object, room.devices + room.bots,
        host ? () => (snapshot!.moves.again ?? snapshot!.moves.redeal)!() : undefined) : null}
      // Đợi bàn lên và phòng đủ người, để không che lời mời, và để cả phòng cùng xem.
      controls={!down && !open && roster && (roster.lobby.full || roster.lobby.go) ? { slug: info.slug, mode: modeOf(info.slug, { room: true }) } : undefined}
      gate={roster ? {
        go: roster.lobby.go, ready: roster.lobby.ready, total: room.devices,
        done: roster.side.done, force: host ? roster.side.go : undefined,
      } : undefined}
      onNew={host && over ? () => snapshot!.moves.redeal!() : undefined}
      foot={debug && <DebugPanel info={tr('{0} · phòng {1} · ghế {2}/{3}', game.name, room.id, room.seat + 1, room.devices) + (room.bots ? ` + ${room.bots}` : '')} />}
      items={(close) => (
        <>
          {host
            ? <button className="pause-item" onClick={() => { close(); setMenu(true); }}>{tr('👥 Quản lý phòng')}</button>
            : myName}
          <button className="pause-item" onClick={() => { close(); setHelp(true); }}>❓ {t('help.title')}</button>
          <button className="pause-item" aria-pressed={debug} onClick={toggleDebug}>{tr('🛠 Gỡ lỗi: {0}', debug ? tr('bật') : tr('tắt'))}</button>
          <button className="pause-item" onClick={() => { close(); table.ask(() => { if (confirm(host ? tr('Đóng phòng? Ván đang chơi sẽ mất.') : tr('Rời phòng?'))) leave(); }); }}>
            🚪 {host ? tr('Đóng phòng') : tr('Rời phòng')}
          </button>
        </>
      )}>
      {waiting ? <p className="status">{tr('Đang nối vào phòng…')}</p>
        : down ? <p className="status">{tr('Mất kết nối với phòng, đang nối lại…')}</p>
        : null}
      {failure && failure === dismissed && <button className="outline-btn" onClick={() => setDismissed(null)}>⚠️ {t('err.show')}</button>}
      {failure && failure !== dismissed && (
        <ErrorPopup title={t(failure === 'error' ? 'err.conn' : `err.${failure}`)} topic={fix}
          text={failure === 'error' ? tr('Không nối được: {0}', error) : STUCK[failure]} onClose={() => setDismissed(failure)}
          action={perm === 'prompt' && failure !== 'host' ? { label: t('net.ask'), run: () => void askLocalNet().then(setPerm) } : undefined} />
      )}
      {help && <HelpLayer onClose={() => setHelp(false)} />}
      {table.sheet}
      {host && roster && joined < guests.length && (
        <button className="outline-btn" aria-haspopup="dialog" onClick={() => setMenu(true)}>{tr('Mời người chơi · đã vào {0}/{1}', joined, guests.length)}</button>
      )}
      {open && (
        <RoomMenu names={roster.names} live={roster.live} guests={guests} bots={room.bots}
          url={(seat) => appUrl(`/${game.name}/?phong=${room.id}&ghe=${seat}&may=${room.devices}${room.bots ? `&bot=${room.bots}` : ''}`)}
          rename={rename} kick={roster.side.kick} close={() => setMenu(false)} />
      )}
      {!host && note && <p className="hint">{note}</p>}
      {!host && roster && !roster.names[room.seat] && myName}
      <BotHold.Provider value={!roster?.lobby.go}>
        {!down && children(snapshot!.state, snapshot!.moves, snapshot!.meta, host ? (seat) => seat >= room.devices : () => false)}
      </BotHold.Provider>
    </Frame>
    </LuotContext.Provider>
  );
}
