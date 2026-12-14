'use client';
// Chế độ gỡ lỗi của phòng: nhật ký kết nối để biết hai máy kẹt ở bước nào. Không ghi địa chỉ IP.
import { useState, useSyncExternalStore } from 'react';

const KEY = 'ovbg.debug';
let lines: readonly string[] = [];
const watchers = new Set<() => void>();
const subscribe = (w: () => void) => { watchers.add(w); return () => { watchers.delete(w); }; };
const NONE: readonly string[] = [];

export function log(text: string) {
  lines = [...lines.slice(-199), `${new Date().toTimeString().slice(0, 8)} ${text}`];
  watchers.forEach((w) => w());
}

/** Loại đường đi: host (mạng nội bộ; `.local` là địa chỉ bị giấu), srflx (qua STUN), relay (qua TURN). */
const kind = (c: { candidateType?: string; type?: string | null; address?: string | null; protocol?: string | null }) =>
  `${c.candidateType ?? c.type}${c.address?.endsWith('.local') ? ' .local' : ''} ${c.protocol ?? ''}`.trim();

/** Theo dõi một đường nối của PeerJS. */
export function watchLink(link: any, label: string) {
  const pc: RTCPeerConnection | undefined = link.peerConnection;
  log(`${label}: đang nối`);
  link.on('open', () => log(`${label}: đã mở`));
  link.on('close', () => log(`${label}: đã đóng`));
  if (!pc) return;
  pc.addEventListener('icecandidate', (e) => log(`${label}: máy này có đường ${e.candidate ? kind(e.candidate) : '(hết)'}`));
  pc.addEventListener('icecandidateerror', (e: any) => log(`${label}: lỗi ICE ${e.errorCode} ${e.url}`));
  pc.addEventListener('iceconnectionstatechange', () => {
    const state = pc.iceConnectionState;
    log(`${label}: ICE ${state}`);
    if (state === 'connected' || state === 'failed') report(pc, label);
  });
}

/** Máy kia đưa ra những đường nào, và cặp đường nào đã thử. */
export async function report(pc: RTCPeerConnection | undefined, label: string) {
  if (!pc || pc.signalingState === 'closed') return;
  const stats = new Map<string, any>((await pc.getStats()) as unknown as Iterable<[string, any]>);
  const all = [...stats.values()];
  const remote = all.filter((s) => s.type === 'remote-candidate').map(kind);
  log(`${label}: máy kia có đường ${remote.join(', ') || '(không có)'}`);
  for (const p of all.filter((s) => s.type === 'candidate-pair')) {
    const end = (id: string) => (stats.has(id) ? kind(stats.get(id)) : '?');
    log(`${label}: cặp ${end(p.localCandidateId)} ↔ ${end(p.remoteCandidateId)}: ${p.state}`);
  }
}

export function useDebug() {
  const [on, setOn] = useState(() => typeof localStorage !== 'undefined' && localStorage.getItem(KEY) === '1');
  const toggle = () => {
    localStorage.setItem(KEY, on ? '0' : '1');
    setOn(!on);
  };
  return [on, toggle] as const;
}

export function DebugPanel({ info }: { info: string }) {
  const shown = useSyncExternalStore(subscribe, () => lines, () => NONE);
  const [copied, setCopied] = useState(false);
  const text = [info, navigator.userAgent, ...shown].join('\n');
  return (
    <div className="debug">
      <button className="link" onClick={() => navigator.clipboard.writeText(text).then(() => setCopied(true))}>
        {copied ? 'Đã chép' : 'Chép nhật ký'}
      </button>
      <pre>{text}</pre>
    </div>
  );
}
