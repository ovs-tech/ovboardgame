// Đọc mã mời phòng quét được: chỉ nhận link phòng của chính web này.

/** Đường dẫn trong web để vào phòng (chưa kèm base), hoặc null nếu mã không phải mã mời. */
export function invitePath(text: string, here: { origin: string; base: string }, slugs: readonly string[]) {
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    return null;
  }
  if (url.origin !== here.origin || !url.pathname.startsWith(`${here.base}/`)) return null;
  const slug = url.pathname.slice(here.base.length).split('/').filter(Boolean).join('/');
  const id = url.searchParams.get('phong') ?? '';
  const seat = Number(url.searchParams.get('ghe'));
  const devices = Number(url.searchParams.get('may'));
  const bots = Number(url.searchParams.get('bot') ?? 0);
  if (!slugs.includes(slug) || !/^[a-z0-9]+$/.test(id) || !Number.isInteger(seat) || seat < 1 || !Number.isInteger(devices) || devices <= seat || !Number.isInteger(bots) || bots < 0) return null;
  return `/${slug}/?phong=${id}&ghe=${seat}&may=${devices}${bots ? `&bot=${bots}` : ''}`;
}
