'use client';
// Đặt tên cho mọi ghế của ván một máy, kể cả ghế máy. Dùng ô tên và khung của menu phòng.
import { useEffect, useRef } from 'react';
import { botSeat } from '../lib/bot';
import { useT } from '../lib/i18n/react';
import { NameField } from './room-menu';

export function NamesDialog({ names, numPlayers, bots, rename, close }: {
  names: string[];
  numPlayers: number;
  bots: number;
  rename: (seat: number, name: string) => void;
  close: () => void;
}) {
  const t = useT();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!ref.current!.open) ref.current!.showModal(); }, []);
  return (
    <dialog ref={ref} className="room-menu" onClose={close}>
      <header>
        <strong>{t('names.title')}</strong>
        <button className="link" onClick={close}>{t('pause.resume')}</button>
      </header>
      <ul>
        {Array.from({ length: numPlayers }, (_, seat) => (
          <li key={seat}>
            <NameField value={names[seat] ?? ''} label={t('person', { n: seat + 1 })} onSave={(n) => rename(seat, n)} />
            {botSeat(seat, numPlayers, bots) && <span>{t('names.bot')}</span>}
          </li>
        ))}
      </ul>
    </dialog>
  );
}

/** Mục "Tên người chơi" trong menu tạm dừng. */
export const namesItem = (label: string, open: () => void) => (
  <button className="pause-item" onClick={open}>{label}</button>
);
