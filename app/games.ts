// Danh sách hộp game trên kệ. Thêm game mới: tạo app/<slug>/page.tsx rồi khai báo ở đây.
export interface GameInfo {
  slug: string;
  name: string;
  min: number;
  max: number;
  color: string;
  icon: string;
  about: string;
  time: string;
  bots?: false; // không có máy chơi thay
}

const RED = '#b83b3f', GREEN = '#2f7d55', BLUE = '#35619c', PLUM = '#7a4a86', OCHRE = '#9a6a14', TEAL = '#27737a';

export const GAMES: GameInfo[] = [
  { slug: 'ca-ngua', name: 'Cờ cá ngựa', min: 2, max: 4, color: RED, icon: '🐴', about: 'Đổ xúc xắc, đua ngựa về chuồng. Đến đúng ô đối phương thì đá.', time: '10–30 phút' },
  { slug: 'ti-phu', name: 'Cờ mua đất', min: 2, max: 4, color: GREEN, icon: '🏠', about: 'Đi quanh bàn, mua địa danh Việt Nam, thu tiền thuê.', time: '20–40 phút' },
  { slug: 'co-vua', name: 'Cờ vua', min: 2, max: 2, color: BLUE, icon: '♞', about: 'Chiếu hết vua đối phương.', time: '10–40 phút' },
  { slug: 'co-tuong', name: 'Cờ tướng', min: 2, max: 2, color: OCHRE, icon: '帥', about: 'Chiếu bí tướng bên kia sông.', time: '10–40 phút' },
  { slug: 'tien-len', name: 'Tiến lên', min: 2, max: 4, color: PLUM, icon: '🃏', about: 'Ai hết bài trước thì thắng.', time: '5–10 phút' },
  { slug: 'bai-cao', name: 'Bài cào', min: 2, max: 6, color: TEAL, icon: '🎴', about: 'Ba lá, so nút.', time: '1–5 phút' },
  { slug: 'xi-lat', name: 'Xì lát', min: 2, max: 4, color: RED, icon: '♠', about: 'Rút bài sao cho gần 21 mà không quắc. Nặn bài tận tay.', time: '5–10 phút' },
  { slug: 'phom', name: 'Phỏm', min: 2, max: 4, color: GREEN, icon: '♣', about: 'Ăn bài, ghép bộ, ai ít điểm rác thì thắng.', time: '5–15 phút' },
  { slug: 'mau-binh', name: 'Mậu binh', min: 2, max: 4, color: BLUE, icon: '♦', about: 'Xếp 13 lá thành 3 chi rồi so từng chi.', time: '5–10 phút' },
  { slug: 'cat-te', name: 'Cát tê', min: 2, max: 6, color: OCHRE, icon: '♥', about: 'Sáu lá, giành vòng cuối.', time: '3–10 phút' },
  { slug: 'lieng', name: 'Liêng', min: 2, max: 6, color: PLUM, icon: '🎲', about: 'Ba lá, tố bằng điểm ảo.', time: '5–15 phút' },
  { slug: 'xi-to', name: 'Xì tố', min: 2, max: 6, color: TEAL, icon: '🂠', about: 'Lật dần từng lá, tố bằng điểm ảo.', time: '5–15 phút' },
  { slug: 'ma-soi', name: 'Ma sói', min: 5, max: 18, color: OCHRE, icon: '🐺', about: 'Giấu vai, tìm sói. Máy làm quản trò.', time: '20–45 phút', bots: false },
];

export const gameInfo = (slug: string) => GAMES.find((g) => g.slug === slug)!;

export const SEATS_KEY = 'ovbg.seats';
