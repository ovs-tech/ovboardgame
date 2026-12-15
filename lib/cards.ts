// Bộ bài 52 lá: số 0..51, hạng = card >> 2 (0 là 3, ..., 11 là A, 12 là 2), chất = card & 3.
export const RANKS = ['3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A', '2'];
export const SUITS = ['♠', '♣', '♦', '♥'];
export const DECK = Array.from({ length: 52 }, (_, i) => i);
export const rankOf = (card: number) => card >> 2;
export const cardName = (card: number) => RANKS[rankOf(card)]! + SUITS[card & 3]!;
/** Số trên lá, át lớn nhất: 2..10, J = 11, Q = 12, K = 13, A = 14. */
export const num = (card: number) => (rankOf(card) === 12 ? 2 : rankOf(card) + 3);

/** Lá bị che trên máy người khác: số âm, mỗi vị trí một số để làm khoá. Giao diện vẽ số âm thành lưng bài. */
export const hide = (cards: number[]) => cards.map((_, i) => -1 - i);
