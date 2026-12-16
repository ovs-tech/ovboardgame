'use client';
// Phần chung của biên bản và thư mời: tờ giấy, mã QR, gửi vào nhóm chat.
import { tr } from '../lib/i18n';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { encode } from 'uqr';
import { useT } from '../lib/i18n/react';
import { ErrorPopup } from './error-popup';

/** Địa chỉ đầy đủ của một trang trong app, để gửi cho người khác. */
export const appUrl = (path = '/') => location.origin + (process.env.NEXT_PUBLIC_BASE_PATH ?? '') + path;

/** Gọi fn đúng lúc ván vừa xong; mở lại trang với ván đã xong thì không tính lại. */
export function useFinish(over: boolean | undefined, fn: () => void) {
  const before = useRef<boolean>(undefined);
  useEffect(() => {
    if (before.current === false && over) fn();
    before.current = over;
  }, [over]); // eslint-disable-line react-hooks/exhaustive-deps
}

export function Paper({ label, back, onBack, children }: { label: string; back: string; onBack: () => void; children: ReactNode }) {
  return (
    <div className="sheet-back" role="dialog" aria-modal="true" aria-label={label}>
      <button className="link sheet-close" onClick={onBack}>← {back}</button>
      <div className="sheet report">{children}</div>
    </div>
  );
}

export function Qr({ url, caption }: { url: string; caption: string }) {
  const { size, data } = encode(url, { border: 2 });
  const path = data.flatMap((row, y) => row.map((on, x) => (on ? `M${x} ${y}h1v1h-1z` : ''))).join('');
  return (
    <figure className="qr">
      <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={tr('Mã QR: {0}', url)} shapeRendering="crispEdges">
        <rect width={size} height={size} fill="#fff" />
        <path d={path} fill="#2a1d16" />
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

/** Mở bảng chia sẻ của máy; máy không có thì chép vào bộ nhớ tạm. */
export function SendButton({ label, text, url }: { label: string; text: string; url: string }) {
  const [note, setNote] = useState('');
  const [failed, setFailed] = useState(false);
  const t = useT();
  const send = async () => {
    try {
      if (navigator.share) await navigator.share({ text, url });
      else {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        setNote(tr('Đã chép, dán vào nhóm chat nhé.'));
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setFailed(true);
    }
  };
  return (
    <>
      <button className="send-btn" onClick={send}>{label}</button>
      {note && <p className="mode" role="status">{note}</p>}
      {failed && <ErrorPopup title={t('err.share')} text={tr('Không gửi được. Link: {0}', '').trim()} detail={url} onClose={() => setFailed(false)} />}
    </>
  );
}
