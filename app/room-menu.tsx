'use client';
// Menu phòng của máy chủ phòng: đặt tên, mời thêm, mời ra. Và ô tên dùng chung với máy khách.
import { useEffect, useRef, useState } from 'react';
import { Qr, SendButton } from './report';

export function NameField({ value, label, onSave }: { value: string; label: string; onSave: (name: string) => void }) {
  return (
    <input className="name-field" key={value} defaultValue={value} placeholder={label} aria-label={`Tên ${label}`} maxLength={12}
      enterKeyHint="done" onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
      onBlur={(e) => { if (e.target.value.trim() !== value) onSave(e.target.value); }} />
  );
}

export function RoomMenu({ names, live, guests, url, rename, kick, close }: {
  names: string[];
  live: boolean[];
  /** Tên gọi mặc định của ghế 1 trở đi. */
  guests: string[];
  url: (seat: number) => string;
  rename: (seat: number, name: string) => void;
  kick: (seat: number) => void;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!ref.current!.open) ref.current!.showModal(); }, []);
  const [picked, setPicked] = useState(0);
  const waiting = guests.map((_, i) => i + 1).filter((s) => !live[s]);
  const invite = waiting.includes(picked) ? picked : waiting[0];
  const label = (seat: number) => guests[seat - 1]!;
  return (
    <dialog ref={ref} className="room-menu" onClose={close}>
      <header>
        <strong>Phòng · đã vào {guests.length - waiting.length}/{guests.length}</strong>
        <button className="link" onClick={close}>Đóng</button>
      </header>
      <ul>
        <li>
          <NameField value={names[0]!} label="Người 1" onSave={(n) => rename(0, n)} />
          <span>chủ phòng</span>
        </li>
        {guests.map((_, i) => (
          <li key={i}>
            <NameField value={names[i + 1]!} label={label(i + 1)} onSave={(n) => rename(i + 1, n)} />
            {live[i + 1]
              ? <button className="link" onClick={() => { if (confirm(`Mời ${names[i + 1] || label(i + 1)} ra khỏi phòng?`)) kick(i + 1); }}>Mời ra</button>
              : <button className="link" aria-pressed={invite === i + 1} onClick={() => setPicked(i + 1)}>Mã mời</button>}
          </li>
        ))}
      </ul>
      {invite !== undefined && (
        <div className="invite">
          <Qr url={url(invite)} caption={`${names[invite] || label(invite)} quét`} />
          <SendButton label="Gửi link" text={`Vào phòng, bạn là ${names[invite] || label(invite)}`} url={url(invite)} />
          {/* Máy vào hụt vẫn giữ chỗ trong ván; mời ra để làm sạch ghế. */}
          <button className="link" onClick={() => kick(invite)}>Làm trống ghế này</button>
        </div>
      )}
    </dialog>
  );
}
