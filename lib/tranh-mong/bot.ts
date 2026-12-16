// Máy chơi tranh mộng: kể câu từ những gì trong tranh, chọn tranh nhiễu và đoán tranh theo từ khoá trong câu.
import type { Brain } from '../bot.ts';
import { scene, type Thing } from './scene.ts';
import type { State } from './rules.ts';

/** Từ khoá gợi ra mỗi hình. Từ đầu tiên là tên máy dùng khi kể. */
const WORDS: Record<Thing, string[]> = {
  moon: ['trăng', 'nguyệt', 'đêm'], star: ['sao', 'tinh tú', 'đêm'], cloud: ['mây', 'trời'], fish: ['cá', 'biển', 'sông'],
  house: ['nhà', 'mái', 'tổ ấm'], boat: ['thuyền', 'biển', 'sông', 'ghe'], key: ['chìa khoá', 'khoá', 'mở'],
  tree: ['cây', 'rừng', 'lá'], mountain: ['núi', 'đồi', 'cao'], ladder: ['thang', 'leo', 'bậc'], door: ['cửa', 'cổng', 'mở'],
  kite: ['diều', 'gió', 'bay'], vit: ['vịt', 'ao', 'bơi'], coc: ['cóc', 'ếch', 'mưa'], lon: ['lợn', 'heo', 'béo'],
  trau: ['trâu', 'ruộng', 'đồng'], ga: ['gà', 'trống', 'sáng'], raven: ['quạ', 'đen', 'chim'], fox: ['cáo', 'ranh', 'khôn'],
  bear: ['gấu', 'mật', 'rừng'], angel: ['thiên thần', 'cánh', 'trời'], piper: ['sáo', 'thổi sáo', 'nhạc'], crown: ['vương miện', 'vua', 'vàng'],
  gem: ['ngọc', 'kim cương', 'quý'], bom: ['bom', 'nổ', 'lửa'], soi: ['sói', 'hú', 'đêm'], xengua: ['xe ngựa', 'bánh xe', 'ngựa'],
  ongngam: ['ống ngắm', 'nhìn', 'xa'], co: ['cờ', 'phất', 'gió'], thung: ['thùng', 'nước', 'gỗ'], com: ['cơm', 'bát', 'ăn'],
  tra: ['trà', 'ấm', 'nóng'], gom: ['gốm', 'bình', 'sứ'], cung: ['cung', 'tên', 'bắn'], motcot: ['chùa một cột', 'chùa', 'sen'],
  thapcham: ['tháp chàm', 'tháp', 'gạch'], phoHoi: ['đèn lồng', 'hội an', 'đỏ'], coloa: ['cổ loa', 'ốc', 'thành'],
  wild: ['đứa trẻ', 'hoang', 'rừng'], cupid: ['tình yêu', 'trái tim', 'tên'], seer: ['tiên tri', 'bói', 'mắt'],
};
/** Không khí của bầu trời, theo thứ tự SKIES. */
const MOOD = [['đêm', 'xanh thẫm'], ['hoàng hôn', 'cam'], ['ban ngày', 'trời xanh'], ['đêm tím', 'tím'], ['rừng', 'xanh lục'], ['bình minh', 'hồng']];

const plain = (text: string) => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');

/** Câu máy kể cho một lá: hình lớn nhất trong tranh và không khí bầu trời. */
export function describe(card: number): string {
  const { things, sky } = scene(card);
  return `${WORDS[things[0]!.thing][0]} ${MOOD[sky]![0]}`;
}

/** Tranh này hợp câu đến đâu: hình lớn tính nặng hơn, người kể gõ không dấu cũng nhận ra. */
export function fit(card: number, clue: string): number {
  const text = plain(clue);
  const { things, sky } = scene(card);
  let score = 0;
  things.forEach(({ thing }, i) => {
    const weight = i === 0 ? 3 : 1.5;
    WORDS[thing].forEach((word, w) => { if (text.includes(plain(word))) score += weight / (1 + w * 0.4); });
  });
  for (const word of MOOD[sky]!) if (text.includes(plain(word))) score += 1;
  return score;
}

/** Chọn lá điểm cao nhất; hoà thì lấy theo số lá và ghế cho khỏi lúc nào cũng lấy lá đầu. */
const best = (cards: number[], seat: number, score: (card: number) => number) =>
  [...cards].sort((a, b) => score(b) - score(a) || (a * 7 + seat) % 11 - (b * 7 + seat) % 11)[0]!;

export const brain: Brain<State> = (s, isBot) => {
  if (s.over || s.phase === 'mo' || !isBot(s.turn)) return null;
  const seat = s.turn;
  const hand = s.hands[seat]!;
  if (s.phase === 'ke') {
    // Kể lá có hình nổi nhất không trùng với lá khác trong tay, để câu không khớp nhầm.
    const lead = (c: number) => scene(c).things[0]!.thing;
    const card = hand.find((c) => hand.every((o) => o === c || lead(o) !== lead(c))) ?? hand[0]!;
    return ['tell', card, describe(card)];
  }
  if (s.phase === 'gop') return ['offer', best(hand, seat, (c) => fit(c, s.clue))];
  const options = s.table.filter((t) => t.by !== seat).map((t) => t.card);
  return ['vote', best(options, seat, (c) => fit(c, s.clue))];
};
