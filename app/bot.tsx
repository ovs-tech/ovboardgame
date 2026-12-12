'use client';
// Chọn số ghế cho máy và cho máy đi. Dùng cho mọi game.
import { useEffect, useRef } from 'react';

export function BotPicker({ max, value, onChange }: { max: number; value: number; onChange: (n: number) => void }) {
  return (
    <label className="bots">
      Số người máy chơi
      <select value={value} onChange={(e) => onChange(Number(e.target.value))}>
        {Array.from({ length: max }, (_, n) => <option key={n} value={n}>{n || 'Không'}</option>)}
      </select>
    </label>
  );
}

export const botsOf = (match: { setupData?: unknown }) => (match.setupData as { bots?: number } | undefined)?.bots ?? 0;

/** `active`: đang tới lúc máy đi. Máy chờ một nhịp sau mỗi thay đổi của `state` cho người xem kịp. */
export function useBot(active: boolean, act: () => void, state: unknown) {
  const key = active ? JSON.stringify(state) : '';
  // Gọi bản act của lần render mới nhất: client.moves đổi sau khi máy chuyển sang người đang có lượt,
  // bản cũ sẽ đi nhân danh người trước và bị từ chối.
  const latest = useRef(act);
  useEffect(() => { latest.current = act; });
  useEffect(() => {
    if (!key) return;
    const timer = setTimeout(() => latest.current(), 900);
    return () => clearTimeout(timer);
  }, [key]);
}
