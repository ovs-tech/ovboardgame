'use client';
// Quét mã mời ngay trên kệ rồi vào thẳng phòng.
import { tr } from '../lib/i18n';
import { useEffect, useRef, useState } from 'react';
import { invitePath } from '../lib/share/invite';
import { GAMES } from './games';
import { useT } from '../lib/i18n/react';
import { Help } from './help';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export function Scanner({ close }: { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [note, setNote] = useState(tr('Đưa mã mời của máy chủ phòng vào khung.'));
  const [failed, setFailed] = useState(false); // không mở được máy ảnh
  const [help, setHelp] = useState(false);
  const t = useT();

  useEffect(() => {
    if (!dialog.current!.open) dialog.current!.showModal();
    let stopped = false;
    let stream: MediaStream | undefined;
    let timer: ReturnType<typeof setTimeout>;

    (async () => {
      let jsQR: typeof import('jsqr').default;
      try {
        jsQR = (await import('jsqr')).default;
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (stopped) return stream.getTracks().forEach((t) => t.stop());
        video.current!.srcObject = stream;
        await video.current!.play();
      } catch {
        if (!stopped) {
          setNote(tr('Không mở được máy ảnh. Hãy cho phép web dùng máy ảnh, hoặc quét bằng app Máy ảnh của điện thoại.'));
          setFailed(true);
        }
        return;
      }
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
      const scan = () => {
        if (stopped) return;
        const v = video.current!;
        if (v.videoWidth) {
          const scale = Math.min(1, 640 / Math.max(v.videoWidth, v.videoHeight));
          canvas.width = v.videoWidth * scale;
          canvas.height = v.videoHeight * scale;
          ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
          const found = jsQR(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height);
          if (found?.data) {
            const path = invitePath(found.data, { origin: location.origin, base: BASE }, GAMES.map((g) => g.slug));
            // Tải trang mới để phòng đọc được mã trên địa chỉ.
            if (path) return location.assign(BASE + path);
            setNote(tr('Mã này không phải mã mời phòng.'));
          }
        }
        timer = setTimeout(scan, 150);
      };
      scan();
    })();

    return () => {
      stopped = true;
      clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  return (
    // Phím Esc lúc đang mở sổ chỉ gấp sổ, không đóng máy quét.
    <dialog ref={dialog} className="room-menu scanner" onClose={close} onCancel={(e) => { if (help) { e.preventDefault(); setHelp(false); } }}>
      <header>
        <strong>{tr('Quét mã vào phòng')}</strong>
        <button className="link" onClick={close}>{tr('Đóng')}</button>
      </header>
      <video ref={video} muted playsInline aria-label={tr('Máy ảnh')} />
      <p role="status">{note}</p>
      {failed && <button className="outline-btn" onClick={() => setHelp(true)}>{t('help.open')}</button>}
      {/* Nằm trong dialog: hộp thoại modal che mọi thứ ở ngoài nó. */}
      {help && <Help topic="camera" onClose={() => setHelp(false)} />}
    </dialog>
  );
}
