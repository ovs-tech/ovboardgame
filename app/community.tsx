// Liên kết cộng đồng và ủng hộ: đặt ở chỗ người chơi đang rảnh tay (chân kệ, mặt sau hộp, hết ván).
import { tr } from '../lib/i18n';
export const LINKS = {
  discord: 'https://discord.gg/bruXmHj6Ex', // ponytail: đổi sang link mời discord.gg/... để người mới vào được
  itch: 'https://ovstudio.itch.io/',
  kofi: 'https://ko-fi.com/laivu',
} as const;

const A = ({ href, children }: { href: string; children: string }) => (
  <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
);

/** Chân kệ: ba đường dẫn nhỏ, không chiếm chỗ của các hộp. */
export function Community() {
  return (
    <nav className="community" aria-label={tr('Cộng đồng')}>
      <A href={LINKS.discord}>Discord</A>
      <A href={LINKS.itch}>itch.io</A>
      <A href={LINKS.kofi}>{tr('☕ Mời tác giả ly cà phê')}</A>
    </nav>
  );
}

/** Một câu mời nhẹ, hiện khi ván kết thúc hoặc ở mặt sau hộp. */
export function Thanks({ text }: { text: string }) {
  return (
    <p className="thanks">
      {text} <A href={LINKS.discord}>{tr('Vào Discord')}</A> · <A href={LINKS.kofi}>{tr('☕ Ủng hộ')}</A>
    </p>
  );
}
