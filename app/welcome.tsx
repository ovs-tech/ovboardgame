'use client';
// Lần đầu mở app (kể cả vào thẳng bằng link mời): hỏi tên người chơi. Bỏ qua được, đổi lại trong Cài đặt.
import { useEffect, useRef, useState } from 'react';
import { useT } from '../lib/i18n/react';
import { NAME_KEY, saveName } from '../lib/names';

export function Welcome() {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const ref = useRef<HTMLDialogElement>(null);
  // Chưa có khoá là chưa từng được hỏi; bỏ qua thì lưu chuỗi rỗng.
  useEffect(() => setOpen(localStorage.getItem(NAME_KEY) === null), []);
  useEffect(() => { if (open && !ref.current!.open) ref.current!.showModal(); }, [open]);
  if (!open) return null;

  const done = (value: string) => {
    saveName(value);
    setOpen(false);
  };
  return (
    <dialog ref={ref} className="room-menu welcome" aria-labelledby="welcome-title" onCancel={(e) => { e.preventDefault(); done(''); }}>
      <form onSubmit={(e) => { e.preventDefault(); done(name); }}>
        <h2 id="welcome-title">{t('welcome.title')}</h2>
        <p>{t('welcome.text')}</p>
        <input className="name-field" autoFocus value={name} maxLength={12} enterKeyHint="done" autoComplete="off"
          placeholder={t('welcome.label')} aria-label={t('welcome.label')} onChange={(e) => setName(e.target.value)} />
        <button className="primary-btn" type="submit" disabled={!name.trim()}>{t('welcome.save')}</button>
        <button className="link" type="button" onClick={() => done('')}>{t('welcome.skip')}</button>
      </form>
    </dialog>
  );
}
