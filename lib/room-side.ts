// Kênh phụ đi chung đường nối với ván: tên người chơi, ai đang ở trong phòng, ai đã xem xong hướng dẫn, mời ra.
// Gói nào cũng có `args: []` để boardgame.io nhận vào rồi bỏ qua.
import { cleanName } from './names';

/** Phần của DataConnection (PeerJS) được dùng ở đây. */
export interface Link {
  open: boolean;
  metadata?: { playerID?: string | null };
  send(data: unknown): void;
  close(): void;
  on(event: 'open' | 'close' | 'data', run: (data?: any) => void): void;
}

/** Cùng xem hướng dẫn trước khi chơi. `go` đã bật thì không tắt: máy vào lại sau tự xem, không ai phải đợi. */
export interface Lobby {
  full: boolean; // đủ người
  ready: number; // số máy đã xem xong
  go: boolean; // bắt đầu chơi
}

export function createSide({ seat, devices, bots = 0, botName = (n) => `Máy ${n}`, name, onChange, onKicked }: {
  seat: number; // 0 là máy chủ phòng
  devices: number;
  /** Ghế máy chơi thay, nằm sau các ghế có người: có tên sẵn để các máy khách gọi đúng. */
  bots?: number;
  botName?: (n: number) => string;
  name: string; // tên đã lưu trên máy này
  onChange: (names: string[], live: boolean[], lobby: Lobby) => void;
  onKicked: () => void;
}) {
  let names: string[] = Array.from({ length: devices + bots }, (_, i) => (i === seat ? cleanName(name) : i >= devices ? botName(i - devices + 1) : ''));
  const links = new Map<Link, number>(); // máy chủ phòng: đường nối → ghế
  let host: Link | undefined; // máy khách: đường nối tới máy chủ phòng
  let mine = names[seat]!;

  const live = () => Array.from({ length: devices }, (_, i) => [...links].some(([link, at]) => at === i && link.open));
  const ready = new Set<number>(); // máy chủ phòng: ghế đã xem xong
  let done = false; // máy này đã xem xong
  let lobby: Lobby = { full: false, ready: 0, go: false };
  const emit = () => {
    if (seat === 0) {
      const full = live().slice(1).every(Boolean);
      // Máy rớt mạng thì không tính là đã xem; vào lại nó tự báo.
      const count = Array.from({ length: devices }, (_, i) => i).filter((i) => ready.has(i) && (i === 0 || live()[i])).length;
      lobby = { full, ready: count, go: lobby.go || count === devices };
    }
    onChange(names, live(), lobby);
  };
  const send = (link: Link | undefined, type: string, extra?: object) => {
    if (link?.open) link.send({ type: `ovbg:${type}`, args: [], ...extra });
  };
  const broadcast = () => {
    emit();
    links.forEach((_, link) => send(link, 'roster', { names, lobby }));
  };
  const set = (at: number, value: unknown) => {
    names = names.map((old, i) => (i === at ? cleanName(value) || (at >= devices ? botName(at - devices + 1) : '') : old));
  };

  return {
    start: emit,
    /** Máy chủ phòng: có máy đang nối vào. */
    accept(link: Link) {
      const at = Number(link.metadata?.playerID);
      if (!Number.isInteger(at) || at < 1 || at >= devices) return;
      links.set(link, at);
      link.on('open', broadcast);
      link.on('close', () => { if (links.delete(link)) { ready.delete(at); broadcast(); } });
      link.on('data', (data) => {
        if (!links.has(link)) return;
        // Máy vào lại không đè lên tên chủ phòng đã đặt; chỉ khi tự sửa tên mới đè.
        if (data?.type === 'ovbg:hello') {
          if (!names[at]) set(at, data.name);
          if (data.done) ready.add(at);
        } else if (data?.type === 'ovbg:rename') set(at, data.name);
        else if (data?.type === 'ovbg:done') ready.add(at);
        else return;
        broadcast();
      });
    },
    /** Máy khách: vừa mở một đường nối tới máy chủ phòng. */
    attach(link: Link) {
      host = link;
      link.on('open', () => send(link, 'hello', { name: mine, done }));
      link.on('data', (data) => {
        if (link !== host) return;
        if (data?.type === 'ovbg:kick') onKicked();
        else if (data?.type === 'ovbg:roster' && Array.isArray(data.names)) {
          names = names.map((_, i) => cleanName(data.names[i]));
          const next = data.lobby;
          lobby = { full: !!next?.full, ready: Number(next?.ready) || 0, go: !!next?.go };
          emit();
        }
      });
    },
    /** Máy chủ phòng đổi được tên mọi ghế, máy khách chỉ đổi được tên mình. */
    rename(at: number, value: string) {
      if (seat !== 0 && at !== seat) return;
      set(at, value);
      if (at === seat) mine = names[at]!;
      if (seat === 0) return broadcast();
      send(host, 'rename', { name: mine });
      emit();
    },
    /** Máy này đã xem xong hướng dẫn. */
    done() {
      done = true;
      if (seat !== 0) return send(host, 'done');
      ready.add(0);
      broadcast();
    },
    /** Máy chủ phòng cho bắt đầu, không đợi ai nữa. */
    go() {
      if (seat !== 0) return;
      lobby = { ...lobby, go: true };
      broadcast();
    },
    kick(at: number) {
      if (seat !== 0 || at === 0) return;
      for (const [link, s] of links) {
        if (s !== at) continue;
        links.delete(link);
        send(link, 'kick');
        setTimeout(() => link.close(), 500); // cho gói mời ra đi trước
      }
      set(at, '');
      ready.delete(at);
      broadcast();
    },
  };
}
export type Side = ReturnType<typeof createSide>;
