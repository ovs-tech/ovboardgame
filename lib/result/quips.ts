// Ba bộ thẻ linh vật (gà, chó, ngựa): mỗi bộ 12 câu cho ba kiểu chúc mừng, chia bùn, chọc quê.
import { tr } from '../i18n/index.ts';

export const MASCOTS = ['ga', 'cho', 'ngua'] as const;
export type Mascot = (typeof MASCOTS)[number];

export const MOODS = ['mung', 'bun', 'treu'] as const;
export type Mood = (typeof MOODS)[number];

/** Mỗi kiểu có hai dáng, các câu lần lượt đổi dáng. */
export const POSES = {
  mung: ['nhay', 'ngau'],
  bun: ['khoc', 'nam'],
  treu: ['le', 'cuoi'],
} as const;
export type Pose = (typeof POSES)[Mood][number];

export const mascotName = (m: Mascot) => ({ ga: tr('Gà Bông'), cho: tr('Cún Mực'), ngua: tr('Ngựa Ô') })[m];
export const moodName = (m: Mood) => ({ mung: tr('Chúc mừng'), bun: tr('Chia bùn'), treu: tr('Chọc quê') })[m];

export function quips(mascot: Mascot, mood: Mood): string[] {
  const all: Record<Mascot, Record<Mood, () => string[]>> = {
    ga: {
      mung: () => [tr('Gáy lên đi, hôm nay bạn là gà chiến!'), tr('Thắng đậm thế này, đẻ trứng vàng rồi.'), tr('Ò ó o! Cả xóm dậy mà xem nhà vô địch.'), tr('Gà nhà người ta là đây chứ đâu.')],
      bun: () => [tr('Thua keo này ta bày ổ khác.'), tr('Buồn gì, gà rụng lông rồi lại mọc.'), tr('Nín đi, cho mượn cánh mà lau nước mắt.'), tr('Hôm nay làm gà mờ, mai làm gà chiến.')],
      treu: () => [tr('Gà quá! Mà tui là gà tui còn thấy gà.'), tr('Đi nước đó mà cũng đi được hả? Cục tác!'), tr('Thóc đâu mà đãi gà rù thế này.'), tr('Đánh hay lắm, lần sau đừng đánh vậy nữa.')],
    },
    cho: {
      mung: () => [tr('Đỉnh quá sen ơi, cho xin khúc xương ăn mừng!'), tr('Vẫy đuôi muốn gãy luôn vì bạn đó.'), tr('Đánh hơi được mùi nhà vô địch từ đầu ván.'), tr('Gâu gâu! Dịch ra là: xuất sắc!')],
      bun: () => [tr('Thua thì thua, tui vẫn thương bạn nhất.'), tr('Lại đây cho dụi một cái là hết buồn.'), tr('Đời như cục xương, có lúc gặm không nổi.'), tr('Không sao, tui cũng rượt đuôi mình hoài có bắt được đâu.')],
      treu: () => [tr('Chơi vậy tới con cún cũng lắc đầu.'), tr('Khôn như tui mà còn hổng hiểu bạn đi gì.'), tr('Ngoan, ngồi xuống, xem người ta thắng nè.'), tr('Thua hoài vậy, ván sau ngồi giữ dép nha.')],
    },
    ngua: {
      mung: () => [tr('Phi nước đại về đích, không ai đuổi kịp!'), tr('Mã đáo thành công, khao cả bàn đi.'), tr('Một ngựa đau cả tàu… ghen tị.'), tr('Hí vang trời: trùm cuối là đây!')],
      bun: () => [tr('Ngựa hay cũng có lúc vấp móng.'), tr('Về chuồng nghỉ xíu, mai phi tiếp.'), tr('Đường dài mới biết ngựa hay, ván ngắn thì thôi.'), tr('Cho mượn bờm mà vuốt cho đỡ tủi.')],
      treu: () => [tr('Ngựa chạy còn bạn… bò theo sau.'), tr('Chiến thuật gì lạ vậy, đi lùi để lấy đà hả?'), tr('Hí hí hí, cho tui cười nốt cái đã.'), tr('Tốc độ này chắc đến Tết sang năm mới thắng.')],
    },
  };
  return all[mascot][mood]();
}
