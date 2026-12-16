// Thứ tự hộp trên kệ: game mới thêm đứng đầu và có nhãn "mới".

/** Số ngày một game còn được coi là mới. */
export const NEW_DAYS = 30;

export const isNew = (added: string | undefined, now: Date) =>
  !!added && now.getTime() - Date.parse(added) < NEW_DAYS * 86_400_000;

/** Game mới lên đầu (mới nhất trước), còn lại giữ nguyên thứ tự. */
export function newFirst<T extends { added?: string }>(games: readonly T[], now: Date): T[] {
  const rank = (g: T) => (isNew(g.added, now) ? Date.parse(g.added!) : 0);
  return [...games].sort((a, b) => rank(b) - rank(a));
}
