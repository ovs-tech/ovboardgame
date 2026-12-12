// Một nước máy chọn: tên move của boardgame.io và tham số. Máy chỉ đọc thứ người ngồi ghế đó được thấy.
export type BotMove = [string, ...unknown[]];

/** `bots` ghế cuối là máy; luôn chừa ít nhất một người. */
export const botSeat = (seat: number, numPlayers: number, bots: number) =>
  seat >= numPlayers - Math.min(bots, numPlayers - 1);
