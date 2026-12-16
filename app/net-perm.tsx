'use client';
// Trước khi vào phòng nhiều máy: kiểm tra quyền tìm máy ở gần, xin nếu được, không được thì mở sổ sửa lỗi.
import { useEffect, useRef, useState } from 'react';
import { useT } from '../lib/i18n/react';
import { askLocalNet, queryLocalNet, type PermState } from '../lib/net-perm/net-perm';
import { Help } from './help';
import './net-perm.css';

/** Trình duyệt không cho hỏi trạng thái thì chỉ nhắc một lần trên mỗi máy. */
const TOLD_KEY = 'ovbg.netTold';

/**
 * Đã có quyền (hoặc đã nhắc rồi) thì gọi `onDone` ngay, không hiện gì.
 * `onCancel`: đóng bảng mà không vào phòng.
 */
export function NetGate({ onDone, onCancel }: { onDone: () => void; onCancel?: () => void }) {
  const t = useT();
  const [state, setState] = useState<PermState | null>(null);
  const [asking, setAsking] = useState(false);
  const [tried, setTried] = useState(false);
  const [help, setHelp] = useState(false);
  const alive = useRef(true);
  const done = () => {
    if (!alive.current) return;
    alive.current = false; // bấm "Vẫn vào phòng" rồi thì câu trả lời tới sau không mở phòng lần nữa
    localStorage.setItem(TOLD_KEY, '1');
    onDone();
  };
  useEffect(() => {
    alive.current = true;
    void queryLocalNet().then((s) => {
      if (!alive.current) return;
      if (s === 'granted' || (s === 'unknown' && localStorage.getItem(TOLD_KEY))) done();
      else setState(s);
    });
    return () => { alive.current = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (state === null) return null;

  const canAsk = state === 'prompt' && !tried;
  const ask = async () => {
    setAsking(true);
    const next = await askLocalNet();
    if (!alive.current) return;
    setAsking(false);
    setTried(true);
    if (next === 'granted') done();
    else setState(next);
  };
  const close = onCancel ?? done;

  return (
    <>
      <div className="np-back" role="dialog" aria-modal="true" aria-label={t('net.title')}
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        onKeyDown={(e) => { if (e.key === 'Escape') close(); }}>
        <div className="np-card">
          <h2>{t('net.title')}</h2>
          <p>{t(state === 'denied' ? 'net.denied' : canAsk ? 'net.why' : 'net.manual')}</p>
          {canAsk
            ? <button autoFocus className="primary-btn" disabled={asking} onClick={ask}>{t(asking ? 'net.asking' : 'net.allow')}</button>
            : <button autoFocus className="primary-btn" onClick={() => setHelp(true)}>{t('help.open')}</button>}
          <button className="outline-btn" onClick={done}>{t('net.anyway')}</button>
        </div>
      </div>
      {help && <Help topic="net" onClose={() => setHelp(false)} />}
    </>
  );
}
