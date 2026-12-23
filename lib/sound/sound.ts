// Tiếng "đi một nước" của từng game, theo thứ được đặt xuống bàn.
const BY_SOUND = {
  card: ['tien-len', 'bai-cao', 'xi-lat', 'phom', 'mau-binh', 'cat-te', 'lieng', 'xi-to', 'sac-mau', 'bom-hen-gio', 'dau-sung', 'mat-danh', 'tranh-mong', 'ky-quan', 'mam-com', 'tru-yeu', 'thap-den', 'noi-gian'],
  place: ['co-vua', 'co-tuong', 'caro', 'ghep-dat', 'lat-gach', 'rut-go', 'dao-hoang', 'song-thanh', 'lap-ban', 'giu-ai', 'ban-thuyen'],
  coin: ['ti-phu', 'tho-ngoc', 'cho-noi', 'lang-nghe', 'pho-cho'],
  stone: ['o-an-quan', 'lo-to', 'mat-tham'],
} as const;

/** Game không kê ở đây (cá ngựa, ma sói) giữ tiếng "cộc" gốc. */
export function stepSound(slug: string | null | undefined): keyof typeof BY_SOUND | 'step' {
  const found = (Object.keys(BY_SOUND) as (keyof typeof BY_SOUND)[]).find((k) => (BY_SOUND[k] as readonly string[]).includes(slug ?? ''));
  return found ?? 'step';
}
