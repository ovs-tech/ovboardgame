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
  outOfTurn?: true; // game.ts cho đi ngoài lượt (seated, anyone, actor, also)
  added?: string; // ngày lên kệ (YYYY-MM-DD): hộp còn mới thì đứng đầu và có nhãn
}

const RED = '#b83b3f', GREEN = '#2f7d55', BLUE = '#35619c', PLUM = '#7a4a86', OCHRE = '#9a6a14', TEAL = '#27737a', INDIGO = '#2c4a75';

export const GAMES: GameInfo[] = [
  { slug: 'ca-ngua', name: 'Cờ cá ngựa', min: 2, max: 4, color: RED, icon: '🐴', about: 'Đổ xúc xắc, đua ngựa về chuồng. Đến đúng ô đối phương thì đá.', time: '10–30 phút' },
  { slug: 'ti-phu', name: 'Cờ mua đất', min: 2, max: 4, color: GREEN, icon: '🏠', about: 'Đi quanh bàn, mua địa danh Việt Nam, thu tiền thuê.', time: '20–40 phút' },
  { slug: 'co-vua', name: 'Cờ vua', min: 2, max: 2, color: BLUE, icon: '♞', about: 'Chiếu hết vua đối phương.', time: '10–40 phút' },
  { slug: 'co-tuong', name: 'Cờ tướng', min: 2, max: 2, color: OCHRE, icon: '帥', about: 'Chiếu bí tướng bên kia sông.', time: '10–40 phút' },
  { slug: 'tien-len', name: 'Tiến lên', min: 2, max: 4, color: PLUM, icon: '🃏', about: 'Ai hết bài trước thì thắng.', time: '5–10 phút' },
  { slug: 'bai-cao', name: 'Bài cào', min: 2, max: 6, color: TEAL, icon: '🎴', about: 'Ba lá, so nút.', time: '1–5 phút', outOfTurn: true },
  { slug: 'xi-lat', name: 'Xì lát', min: 2, max: 4, color: RED, icon: '♠', about: 'Rút bài sao cho gần 21 mà không quắc. Nặn bài tận tay.', time: '5–10 phút', outOfTurn: true },
  { slug: 'phom', name: 'Phỏm', min: 2, max: 4, color: GREEN, icon: '♣', about: 'Ăn bài, ghép bộ, ai ít điểm rác thì thắng.', time: '5–15 phút', outOfTurn: true },
  { slug: 'mau-binh', name: 'Mậu binh', min: 2, max: 4, color: BLUE, icon: '♦', about: 'Xếp 13 lá thành 3 chi rồi so từng chi.', time: '5–10 phút', outOfTurn: true },
  { slug: 'cat-te', name: 'Cát tê', min: 2, max: 6, color: OCHRE, icon: '♥', about: 'Sáu lá, giành vòng cuối.', time: '3–10 phút', outOfTurn: true },
  { slug: 'lieng', name: 'Liêng', min: 2, max: 6, color: PLUM, icon: '🎲', about: 'Ba lá, tố bằng điểm ảo.', time: '5–15 phút', outOfTurn: true },
  { slug: 'xi-to', name: 'Xì tố', min: 2, max: 6, color: TEAL, icon: '🂠', about: 'Lật dần từng lá, tố bằng điểm ảo.', time: '5–15 phút', outOfTurn: true },
  { slug: 'ma-soi', name: 'Ma sói', min: 5, max: 18, color: OCHRE, icon: '🐺', about: 'Giấu vai, tìm sói. Máy làm quản trò.', time: '20–45 phút' },
  { slug: 'noi-gian', name: 'Nội gián', min: 5, max: 10, color: BLUE, icon: '🕶️', about: 'Lập đội đi phi vụ, soi ra kẻ phá ngầm.', time: '20–30 phút', outOfTurn: true, added: '2026-12-15' },
  { slug: 'o-an-quan', name: 'Ô ăn quan', min: 2, max: 2, color: GREEN, icon: '🗿', about: 'Rải sỏi, ăn quân, giành quan.', time: '5–15 phút' },
  { slug: 'lo-to', name: 'Lô tô', min: 2, max: 6, color: RED, icon: '🔢', about: 'Máy xổ số, đủ một hàng thì hô Kinh.', time: '5–10 phút', outOfTurn: true },
  { slug: 'rut-go', name: 'Rút gỗ', min: 2, max: 4, color: OCHRE, icon: '🌲', about: 'Rút từng thanh, đừng làm đổ tháp.', time: '3–10 phút' },
  { slug: 'sac-mau', name: 'Bài sắc màu', min: 2, max: 6, color: BLUE, icon: '🌈', about: 'Cùng màu hoặc cùng số, nhớ hô còn một lá.', time: '5–15 phút', outOfTurn: true },
  { slug: 'bom-hen-gio', name: 'Bom hẹn giờ', min: 2, max: 5, color: RED, icon: '💣', about: 'Đừng rút trúng bom. Ép, né, chặn nhau.', time: '10–15 phút', outOfTurn: true },
  { slug: 'dau-sung', name: 'Đấu súng miền biên', min: 4, max: 7, color: OCHRE, icon: '🤠', about: 'Giấu vai, bắn nhau giữa thị trấn.', time: '20–40 phút', outOfTurn: true },
  { slug: 'lat-gach', name: 'Lát gạch', min: 2, max: 4, color: TEAL, icon: '🧱', about: 'Gom gạch cùng màu, lát tường lấy điểm.', time: '20–35 phút' },
  { slug: 'tho-ngoc', name: 'Thợ ngọc', min: 2, max: 4, color: PLUM, icon: '💎', about: 'Gom đá quý, mua thẻ, hút khách.', time: '25–40 phút' },
  { slug: 'mat-danh', name: 'Mật danh', min: 4, max: 8, color: BLUE, icon: '🕵️', about: 'Hai đội đoán từ theo gợi ý một chữ.', time: '10–20 phút', outOfTurn: true },
  { slug: 'tranh-mong', name: 'Tranh mộng', min: 3, max: 6, color: PLUM, icon: '🎨', about: 'Kể một câu cho bức tranh, đoán ý nhau.', time: '20–30 phút' },
  { slug: 'ghep-dat', name: 'Ghép đất', min: 2, max: 5, color: GREEN, icon: '🗺️', about: 'Ghép mảnh thành bản đồ, cắm người giữ đất.', time: '25–45 phút' },
  { slug: 'dao-hoang', name: 'Đảo khai hoang', min: 2, max: 4, color: TEAL, icon: '🏝️', about: 'Gom tài nguyên, mở đường, dựng làng.', time: '40–75 phút', outOfTurn: true },
  { slug: 'song-thanh', name: 'Song Thành', min: 2, max: 2, color: INDIGO, icon: '🏯', about: 'Hai thành phố đua nhau: lấy lá, dựng kỳ quan, giữ biên, gom học thuật.', time: '20–30 phút', added: '2026-12-21' },
  { slug: 'lap-ban', name: 'Lập bản', min: 2, max: 4, color: INDIGO, icon: '⛰️', about: 'Chọn cột việc, lập bản trên núi, giành sáu sao.', time: '30–50 phút', outOfTurn: true, added: '2026-12-21' },
  { slug: 'ky-quan', name: 'Kỳ quan', min: 3, max: 6, color: OCHRE, icon: '🏛️', about: 'Chọn một lá, chuyền phần còn lại, dựng kỳ quan.', time: '30–45 phút' },
  { slug: 'cho-noi', name: 'Chợ nổi', min: 2, max: 4, color: TEAL, icon: '⛵', about: 'Chèo ghe dọc sông, dựng sạp, mua bài, hầu thần.', time: '30–45 phút', added: '2026-12-21' },
  { slug: 'lang-nghe', name: 'Làng nghề', min: 2, max: 4, color: TEAL, icon: '🏺', about: 'Đặt thợ vào ô, mua bài vào bộ, tranh thanh danh ba làng.', time: '30–45 phút', added: '2026-12-21' },
  { slug: 'mam-com', name: 'Mâm cơm nhà', min: 2, max: 5, color: GREEN, icon: '🍚', about: 'Gắp món, chuyền mâm, dọn đủ bữa.', time: '10–15 phút' },
  { slug: 'pho-cho', name: 'Phố chợ', min: 2, max: 4, color: OCHRE, icon: '🏮', about: 'Mua rẻ bán đắt, giao đơn cho khách.', time: '15–25 phút' },
  { slug: 'giu-ai', name: 'Giữ ải', min: 2, max: 2, color: RED, icon: '🏯', about: 'Điều quân giành bảy cửa ải.', time: '10–20 phút' },
  { slug: 'mat-tham', name: 'Mật thám', min: 2, max: 4, color: PLUM, icon: '🔍', about: 'Đoán dãy số kín của đối phương.', time: '10–20 phút' },
  { slug: 'tru-yeu', name: 'Trừ yêu', min: 2, max: 4, color: GREEN, icon: '🐉', about: 'Cả đội xuyên bốn vùng, đánh quái, hạ trùm.', time: '25–40 phút', outOfTurn: true, added: '2026-12-15' },
  { slug: 'caro', name: 'Cờ caro', min: 2, max: 2, color: INDIGO, icon: '✕', about: 'Nối năm quân liền hàng trước đối phương.', time: '5–15 phút', added: '2026-12-15' },
  { slug: 'ban-thuyen', name: 'Bắn thuyền', min: 2, max: 2, color: TEAL, icon: '🚢', about: 'Giấu đội thuyền, đoán ô và bắn chìm thuyền đối phương.', time: '10–20 phút', outOfTurn: true, added: '2026-12-15' },
  { slug: 'thap-den', name: 'Thắp đèn', min: 2, max: 6, color: TEAL, icon: '🕯️', about: 'Đoán số nước ăn, đúng thì đèn sáng.', time: '15–25 phút' },
];

export const gameInfo = (slug: string) => GAMES.find((g) => g.slug === slug)!;

/** Khoá localStorage của ván dở. Đổi hình dạng `G` thì tăng số ở đây. */
export const saveKey = (slug: string) => `ovbg.${slug}.v${slug === 'ca-ngua' ? 3 : gameInfo(slug).outOfTurn ? 2 : 1}`;

export const SEATS_KEY = 'ovbg.seats';
