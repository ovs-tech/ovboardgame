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

/** `name`: người được gọi tên trong câu (người thắng, hoặc người thua). */
export function quips(mascot: Mascot, mood: Mood, name: string): string[] {
  const all: Record<Mascot, Record<Mood, () => string[]>> = {
    ga: {
      mung: () => [tr('Gáy lên đi {0}, hôm nay bạn là gà chiến!', name), tr('{0} thắng đậm thế này, đẻ trứng vàng rồi.', name), tr('Ò ó o! Cả xóm dậy mà xem {0} vô địch.', name), tr('Gà nhà người ta là {0} chứ đâu.', name)],
      bun: () => [tr('Thua keo này {0} bày ổ khác.', name), tr('Buồn gì {0}, gà rụng lông rồi lại mọc.', name), tr('Nín đi {0}, cho mượn cánh mà lau nước mắt.', name), tr('Hôm nay {0} làm gà mờ, mai làm gà chiến.', name)],
      treu: () => [tr('{0} gà quá! Tui là gà mà còn thấy gà.', name), tr('{0} đi nước đó mà cũng đi được hả? Cục tác!', name), tr('Thóc đâu mà đãi gà rù như {0}.', name), tr('{0} đánh hay lắm, lần sau đừng đánh vậy nữa.', name)],
    },
    cho: {
      mung: () => [tr('Đỉnh quá {0} ơi, cho xin khúc xương ăn mừng!', name), tr('Vẫy đuôi muốn gãy luôn vì {0} đó.', name), tr('Đánh hơi từ đầu ván đã biết {0} vô địch.', name), tr('Gâu gâu! Dịch ra là: {0} xuất sắc!', name)],
      bun: () => [tr('Thua thì thua, tui vẫn thương {0} nhất.', name), tr('{0} lại đây cho dụi một cái là hết buồn.', name), tr('Đời như cục xương, {0} gặm chưa nổi thôi.', name), tr('Không sao {0}, tui rượt đuôi hoài có bắt được đâu.', name)],
      treu: () => [tr('{0} chơi vậy tới con cún cũng lắc đầu.', name), tr('Khôn như tui mà còn hổng hiểu {0} đi gì.', name), tr('{0} ngoan, ngồi xuống, xem người ta thắng nè.', name), tr('{0} thua vậy, ván sau ngồi giữ dép nha.', name)],
    },
    ngua: {
      mung: () => [tr('{0} phi nước đại về đích, không ai đuổi kịp!', name), tr('{0} mã đáo thành công, khao cả bàn đi.', name), tr('Một mình {0} thắng, cả tàu… ghen tị.', name), tr('Hí vang trời: trùm cuối là {0}!', name)],
      bun: () => [tr('Ngựa hay như {0} cũng có lúc vấp móng.', name), tr('{0} về chuồng nghỉ xíu, mai phi tiếp.', name), tr('Đường dài mới biết {0} hay, ván ngắn thì thôi.', name), tr('{0}, cho mượn bờm mà vuốt cho đỡ tủi.', name)],
      treu: () => [tr('Ngựa chạy còn {0}… bò theo sau.', name), tr('Chiến thuật gì lạ vậy {0}, đi lùi để lấy đà hả?', name), tr('Hí hí hí, {0} ơi cho tui cười nốt cái đã.', name), tr('{0} cứ vậy chắc đến Tết sang năm mới thắng.', name)],
    },
  };
  return all[mascot][mood]();
}
