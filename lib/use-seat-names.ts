'use client';
// Tên người chơi của ván một máy: đặt lại được cho mọi ghế, máy tự đặt tên cho ghế máy. Cùng kho với tên trong phòng (`lib/names.ts`).
import { useCallback, useEffect, useMemo, useState } from 'react';
import { cleanName, NAME_KEY, onName, seatNames, setNames } from './names';

interface Match {
  id: string;
  numPlayers: number;
  setupData?: unknown;
}

const read = (key: string, id: string): string[] => {
  try {
    const saved = JSON.parse(localStorage.getItem(`${key}.ten`) ?? 'null') as { id?: string; names?: unknown } | null;
    return saved?.id === id && Array.isArray(saved.names) ? saved.names.map(cleanName) : [];
  } catch {
    return [];
  }
};

/** `match` rỗng (chưa có ván, hoặc đang trong phòng) thì để yên tên đang có. */
export function useSeatNames(key: string, match: Match | null | undefined) {
  const [own, setOwn] = useState<string[]>([]);
  const [mine, setMine] = useState('');
  const id = match?.id;
  useEffect(() => {
    setOwn(id ? read(key, id) : []);
    setMine(localStorage.getItem(NAME_KEY) ?? '');
  }, [key, id]);
  useEffect(() => onName(setMine), []);

  const bots = (match?.setupData as { bots?: number } | undefined)?.bots ?? 0;
  const count = match?.numPlayers;
  const names = useMemo(() => (id && count ? seatNames(id, count, bots, own, mine) : []), [id, count, bots, own, mine]);
  // Đặt ngay lúc vẽ để `who()` ở các component con đọc đúng tên của lần vẽ này.
  if (id) setNames(names);
  useEffect(() => () => { if (id) setNames([]); }, [id]);

  const rename = useCallback((seat: number, value: string) => {
    if (!id || !count) return;
    const next = Array.from({ length: count }, (_, i) => (i === seat ? cleanName(value) : own[i] ?? ''));
    localStorage.setItem(`${key}.ten`, JSON.stringify({ id, names: next }));
    if (seat === 0) { // tên ghế 1 là tên của máy này, vào phòng cũng dùng
      localStorage.setItem(NAME_KEY, next[0]!);
      setMine(next[0]!);
    }
    setOwn(next);
  }, [key, id, count, own]);

  return { names, rename, bots };
}
