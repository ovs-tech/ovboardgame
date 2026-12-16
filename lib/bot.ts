// Một nước máy chọn: tên move của boardgame.io và tham số. Máy chỉ đọc thứ người ngồi ghế đó được thấy.
export type BotMove = [string, ...unknown[]];

/** `bots` ghế cuối là máy; luôn chừa ít nhất một người. */
export const botSeat = (seat: number, numPlayers: number, bots: number) =>
  seat >= numPlayers - Math.min(bots, numPlayers - 1);

/**
 * Bộ não của một game: nhìn bàn mà một ghế máy được thấy, trả nước của ghế máy đang phải làm việc,
 * hoặc null khi chưa tới lúc máy đi. Giao diện một máy, phòng nhiều máy và test đều gọi đúng hàm này.
 * Nước của ghế `seated` mang ghế ở tham số đầu, giống `moves.<tên>(ghế, ...)`.
 */
export type Brain<S> = (state: S, isBot: (seat: number) => boolean) => BotMove | null;

/** Game theo lượt: máy đi khi tới lượt ghế máy. `actor`: ghế phải đi nếu không phải ghế đang giữ lượt. */
export const turnBrain = <S extends { turn: number; over: boolean }>(
  bot: (state: S) => BotMove | null,
  actor: (state: S) => number = (s) => s.turn,
): Brain<S> => (state, isBot) => (!state.over && isBot(actor(state)) ? bot(state) : null);
