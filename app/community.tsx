// Liên kết cộng đồng và ủng hộ: đặt ở chỗ người chơi đang rảnh tay (chân kệ, mặt sau hộp, hết ván).
import { useTr } from '../lib/i18n/react';
export const LINKS = {
  discord: 'https://discord.gg/bruXmHj6Ex', // ponytail: đổi sang link mời discord.gg/... để người mới vào được
  itch: 'https://ovstudio.itch.io/',
  kofi: 'https://ko-fi.com/laivu',
} as const;

// Hình vẽ tay, không dùng logo thương hiệu: bong bóng chat, tay cầm chơi game, ly cà phê.
const ICONS = {
  discord: <path d="M4 5h16v11H11l-5 4v-4H4zM8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01" />,
  itch: <path d="M7 7h10a5 5 0 0 1 4 8c-1 4-4 3-6 0H9c-2 3-5 4-6 0a5 5 0 0 1 4-8zM8 9.5v3M6.500 11h3M16 10h.01M18 12h.01" />,
  kofi: <path d="M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 11h1a2.500 2.500 0 0 1 0 5h-1.500M8 3v3M12 3v3" />,
} as const;

const A = ({ to, children }: { to: keyof typeof LINKS; children: string }) => (
  <a href={LINKS[to]} target="_blank" rel="noopener noreferrer">
    <svg className="link-icon" viewBox="0 0 24 24" aria-hidden="true">{ICONS[to]}</svg>
    {children}
  </a>
);

/** Chân kệ: ba đường dẫn nhỏ, không chiếm chỗ của các hộp. */
export function Community() {
  const tr = useTr();
  return (
    <nav className="community" aria-label={tr('Cộng đồng')}>
      <A to="discord">Discord</A>
      <A to="itch">itch.io</A>
      <A to="kofi">{tr('Mời tác giả ly cà phê')}</A>
    </nav>
  );
}

/** Một câu mời nhẹ, hiện khi ván kết thúc hoặc ở mặt sau hộp. */
export function Thanks({ text }: { text: string }) {
  const tr = useTr();
  return (
    <p className="thanks">
      {tr(text)} <A to="discord">{tr('Vào Discord')}</A> · <A to="kofi">{tr('Ủng hộ')}</A>
    </p>
  );
}
