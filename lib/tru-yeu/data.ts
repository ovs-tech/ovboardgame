// Trừ yêu: nhân vật, yêu quái, chuyện dọc đường và bảo vật. Toàn bộ tự đặt, mượn hình tượng dân gian.

import { tr } from '../i18n';
export type Kind = 'chem' | 'phep' | 'meo';
export const KINDS: Record<Kind, string> = { chem: tr('Sức'), phep: tr('Phép'), meo: tr('Mẹo') };

/** `need` là số d20 phải đạt. `creative`: đòn tự nghĩ, đổ càng cao càng mạnh. */
export interface Attack { name: string; kind: Kind; need: number; dmg: number; stun?: boolean; creative?: boolean }

export interface Special {
  name: string;
  note: string;
  dmg?: number;
  stun?: number; // số lần phản đòn quái bị mất
  gold?: number;
  healAll?: number;
  healOne?: number; // hồi cho người còn ít máu nhất
}

export interface Hero {
  name: string;
  role: string;
  color: string;
  styles: { name: string; attacks: Attack[] }[];
  specials: Special[];
}

const hit = (name: string, kind: Kind, need: number, dmg: number, stun?: boolean): Attack => ({ name, kind, need, dmg, stun });
const free = (name: string): Attack => ({ name, kind: 'meo', need: 8, dmg: 1, creative: true });

export const HEROES: Hero[] = [
  {
    name: tr('Chú Tiều'), role: tr('Sức vóc hơn người'), color: '#f0898a',
    styles: [
      { name: tr('Búa rừng'), attacks: [hit(tr('Bổ củi'), 'chem', 7, 2), hit(tr('Bổ trời giáng'), 'chem', 13, 3, true), free(tr('Tiện gì quật nấy'))] },
      { name: tr('Đòn gánh'), attacks: [hit(tr('Phang ngang'), 'chem', 6, 2), hit(tr('Quét trụ'), 'meo', 11, 2, true), free(tr('Múa đòn gánh'))] },
    ],
    specials: [
      { name: tr('Dồn sức'), note: tr('Chắc chắn trúng, quái mất 3 máu.'), dmg: 3 },
      { name: tr('Đỡ đòn'), note: tr('Quái mất 1 máu và không phản đòn 2 lần.'), dmg: 1, stun: 2 },
    ],
  },
  {
    name: tr('Thầy Pháp'), role: tr('Bùa chú và sấm sét'), color: '#8fc4ee',
    styles: [
      { name: tr('Bùa lửa'), attacks: [hit(tr('Đốm lửa'), 'phep', 7, 2), hit(tr('Hoả phù'), 'phep', 14, 4), free(tr('Vẽ bùa tại chỗ'))] },
      { name: tr('Kiếm gỗ đào'), attacks: [hit(tr('Gõ kiếm'), 'chem', 6, 2), hit(tr('Trấn yểm'), 'phep', 12, 2, true), free(tr('Đọc chú bừa'))] },
    ],
    specials: [
      { name: tr('Gọi sấm'), note: tr('Chắc chắn trúng, quái mất 2 máu và không phản đòn.'), dmg: 2, stun: 1 },
      { name: tr('Bùa bình an'), note: tr('Cả đội hồi 2 máu.'), healAll: 2 },
    ],
  },
  {
    name: tr('Cô Đào'), role: tr('Tiếng hát cứu người'), color: '#f5d372',
    styles: [
      { name: tr('Đàn nguyệt'), attacks: [hit(tr('Gảy chói tai'), 'phep', 7, 2), hit(tr('Đứt dây đoạt phách'), 'phep', 13, 3, true), free(tr('Hát đối với yêu'))] },
      { name: tr('Quạt sắt'), attacks: [hit(tr('Vỗ quạt'), 'chem', 6, 2), hit(tr('Xoè quạt chém'), 'chem', 13, 3), free(tr('Múa mê hồn'))] },
    ],
    specials: [
      { name: tr('Khúc hồi sinh'), note: tr('Người trong trận còn ít máu nhất hồi 6 máu.'), healOne: 6 },
      { name: tr('Hát ru'), note: tr('Quái ngủ gật: không phản đòn 3 lần.'), stun: 3 },
    ],
  },
  {
    name: tr('Tí Nhanh'), role: tr('Lanh tay, lắm mẹo'), color: '#9bd8a4',
    styles: [
      { name: tr('Ná thun'), attacks: [hit(tr('Bắn sỏi'), 'meo', 7, 2), hit(tr('Nhắm vào mắt'), 'meo', 13, 3, true), free(tr('Bày trò lừa'))] },
      { name: tr('Dao găm'), attacks: [hit(tr('Đâm lén'), 'chem', 8, 2), hit(tr('Song đao'), 'chem', 14, 4), free(tr('Trèo lên lưng quái'))] },
    ],
    specials: [
      { name: tr('Đánh úp'), note: tr('Chắc chắn trúng, quái mất 2 máu, bạn được 1 vàng.'), dmg: 2, gold: 1 },
      { name: tr('Móc túi'), note: tr('Bạn được 2 vàng, quái không phản đòn.'), gold: 2, stun: 1 },
    ],
  },
];

/** Tay nải mỗi người mang theo, chỉ để gợi ý cách bày đòn tự nghĩ. */
export const PACKS = [tr('cuộn dây thừng'), tr('hũ mắm tôm'), tr('gương đồng'), tr('ống sáo trúc'), tr('túi vôi bột'), tr('cái nơm cá'), tr('chùm pháo tép'), tr('nắm xôi nếp')];

/** Một dòng đòn của quái: đổ d10 không quá `upTo` thì trúng đòn này. */
export interface Hit { upTo: number; name: string; dmg: number }

export interface Monster {
  name: string;
  art: string;
  hp: number;
  hits: Hit[];
  gold: number;
  item?: boolean;
  weak?: Kind; // trúng loại đòn này mất thêm 1 máu
  tough?: Kind; // loại đòn này bớt 1 máu
  story: string;
  win: string;
}

const hits = (miss: number, a: [number, string, number], b: [string, number]): Hit[] => [
  { upTo: miss, name: tr('đánh hụt'), dmg: 0 },
  { upTo: a[0], name: a[1], dmg: a[2] },
  { upTo: 10, name: b[0], dmg: b[1] },
];

/** Hiệu lực của một lá chuyện: cộng trừ máu, vàng, hoặc nhặt được bảo vật. */
export interface Effect { hp?: number; gold?: number; item?: boolean }
export type Card =
  | { title: string; story: string; kind: 'dm'; ask: string; bands: { upTo: number; text: string; effect: Effect }[] }
  | { title: string; story: string; kind: 'each'; ask: string; need: number; ok: [string, Effect]; fail: [string, Effect] }
  | { title: string; story: string; kind: 'choice'; ask: string; options: { label: string; text: string; effect: Effect }[] };

/** Người kể đổ d10: thấp xui, giữa vừa, cao may. */
const luck = (title: string, story: string, bad: [string, Effect], mid: [string, Effect], good: [string, Effect]): Card => ({
  title, story, kind: 'dm', ask: tr('Người kể đổ xúc xắc 10 mặt.'),
  bands: [
    { upTo: 3, text: bad[0], effect: bad[1] },
    { upTo: 7, text: mid[0], effect: mid[1] },
    { upTo: 10, text: good[0], effect: good[1] },
  ],
});
/** Ai cũng phải tự đổ d20, được hay mất tính riêng từng người. */
const each = (title: string, story: string, need: number, ok: [string, Effect], fail: [string, Effect]): Card => ({
  title, story, kind: 'each', ask: tr('Mỗi người tự đổ xúc xắc 20 mặt, cần từ {0} trở lên.', need), need, ok, fail,
});
/** Cả đội bàn rồi chọn. */
const choice = (title: string, story: string, ...options: [string, string, Effect][]): Card => ({
  title, story, kind: 'choice', ask: tr('Cả đội bàn nhau rồi chọn một.'),
  options: options.map(([label, text, effect]) => ({ label, text, effect })),
});

export interface Region { name: string; color: string; cards: Card[]; monsters: Monster[] }

export const REGIONS: Region[] = [
  {
    name: tr('Rừng Già'), color: '#3c7a4b',
    cards: [
      each(tr('Cầu khỉ'), tr('Cây cầu tre vắt qua vực đung đưa trong gió.'), 7, [tr('Qua êm.'), {}], [tr('Trượt chân, mất 2 máu.'), { hp: -2 }]),
      luck(tr('Nấm lạ'), tr('Một vạt nấm đỏ chót mọc quanh gốc đa.'), [tr('Nấm độc! Cả đội mất 2 máu.'), { hp: -2 }], [tr('Chẳng ai dám ăn.'), {}], [tr('Nấm quý, cả đội hồi 3 máu.'), { hp: 3 }]),
      choice(tr('Tiếng kêu cứu'), tr('Có người kêu cứu trong bụi gai.'), [tr('Chui vào cứu'), tr('Gai cào xước, mỗi người mất 1 máu nhưng được tạ ơn 2 vàng.'), { hp: -1, gold: 2 }], [tr('Đi tiếp'), tr('Đường rừng lại im ắng.'), {}]),
      luck(tr('Ông tiều già'), tr('Một ông lão ngồi mài rìu bên đường.'), [tr('Ông chỉ nhầm lối, cả đội mất 1 máu.'), { hp: -1 }], [tr('Ông mời nước vối, hồi 2 máu.'), { hp: 2 }], [tr('Ông tặng một bảo vật.'), { item: true }]),
      each(tr('Ong vò vẽ'), tr('Đàn ong ào ra từ tổ to bằng cái thúng.'), 9, [tr('Chạy kịp, còn vớ được tảng mật bán 1 vàng.'), { gold: 1 }], [tr('Bị đốt, mất 2 máu.'), { hp: -2 }]),
      choice(tr('Suối trong'), tr('Con suối mát rượi, đáy lấp lánh.'), [tr('Nghỉ chân'), tr('Cả đội hồi 3 máu.'), { hp: 3 }], [tr('Đãi vàng'), tr('Mỗi người được 1 vàng, lưng mỏi nhừ: mất 1 máu.'), { gold: 1, hp: -1 }]),
    ],
    monsters: [
      { name: tr('Sói mắt đỏ'), art: 'soi', hp: 4, hits: hits(3, [7, tr('cắn'), 2], [tr('vồ cổ'), 3]), gold: 2, story: tr('Đôi mắt đỏ rực hiện ra sau bụi rậm.'), win: tr('Con sói cụp đuôi trốn mất.') },
      { name: tr('Ma cây'), art: 'cay', hp: 5, hits: hits(4, [8, tr('quất rễ'), 2], [tr('siết chặt'), 3]), gold: 2, weak: 'phep', story: tr('Gốc cổ thụ mở mắt, rễ trồi lên khỏi đất.'), win: tr('Ma cây đứng im, lại thành gỗ mục.') },
      { name: tr('Rắn hổ chúa'), art: 'ran', hp: 4, hits: hits(3, [8, tr('đớp'), 2], [tr('phun nọc'), 3]), gold: 1, item: true, weak: 'chem', story: tr('Cái bành to bằng nón lá dựng lên giữa lối.'), win: tr('Rắn chúa để lại viên ngọc rồi trườn đi.') },
    ],
  },
  {
    name: tr('Núi Đá'), color: '#9a6a14',
    cards: [
      each(tr('Đá lở'), tr('Ầm ầm, đá tảng lăn từ đỉnh xuống.'), 9, [tr('Né được hết.'), {}], [tr('Bị đá đập trúng, mất 2 máu.'), { hp: -2 }]),
      luck(tr('Hang dơi'), tr('Lối tắt chui qua một cái hang tối om.'), [tr('Dơi ùa ra, cả đội mất 2 máu.'), { hp: -2 }], [tr('Qua hang bình yên.'), {}], [tr('Đáy hang có hũ vàng, mỗi người 2 vàng.'), { gold: 2 }]),
      choice(tr('Vách đứng'), tr('Phải vượt vách đá chắn ngang.'), [tr('Leo thẳng'), tr('Tay toạc máu, mất 2 máu, lượm được 2 vàng trên đỉnh.'), { hp: -2, gold: 2 }], [tr('Đi vòng'), tr('Xa nhưng an toàn, mệt mất 1 máu.'), { hp: -1 }]),
      luck(tr('Thợ rèn ẩn cư'), tr('Tiếng búa vọng ra từ lều đá.'), [tr('Lò nổ, cả đội mất 1 máu.'), { hp: -1 }], [tr('Bác thợ cho ăn cơm, hồi 2 máu.'), { hp: 2 }], [tr('Bác tặng một bảo vật.'), { item: true }]),
      each(tr('Gió hú'), tr('Gió thốc mạnh như muốn cuốn người xuống vực.'), 8, [tr('Bám chắc, nhặt được 1 vàng.'), { gold: 1 }], [tr('Ngã đập gối, mất 2 máu.'), { hp: -2 }]),
      choice(tr('Cái bàn cờ đá'), tr('Hai tượng đá ngồi đánh cờ, mời một ván.'), [tr('Ngồi đánh'), tr('Thắng ván cờ, được một bảo vật; ngồi lâu mỏi, mất 1 máu.'), { item: true, hp: -1 }], [tr('Xin kiếu'), tr('Cả đội tranh thủ nghỉ, hồi 2 máu.'), { hp: 2 }]),
    ],
    monsters: [
      { name: tr('Khỉ đá'), art: 'khi', hp: 4, hits: hits(3, [8, tr('ném đá'), 2], [tr('đấm'), 3]), gold: 2, story: tr('Một con khỉ bằng đá nhe răng cười.'), win: tr('Khỉ đá vỡ thành đống sỏi.') },
      { name: tr('Dơi quỷ'), art: 'doi', hp: 4, hits: hits(4, [8, tr('hút máu'), 2], [tr('rít thủng tai'), 3]), gold: 1, item: true, weak: 'meo', story: tr('Đôi cánh đen che kín miệng hang.'), win: tr('Dơi quỷ bay mất, đánh rơi đồ cướp được.') },
      { name: tr('Người đá'), art: 'da', hp: 5, hits: hits(5, [8, tr('gạt tay'), 2], [tr('giậm đất'), 4]), gold: 3, tough: 'chem', weak: 'phep', story: tr('Vách núi cựa mình đứng dậy.'), win: tr('Người đá rã ra, lộ mạch vàng.') },
    ],
  },
  {
    name: tr('Bến Sông'), color: '#23466b',
    cards: [
      each(tr('Nước xiết'), tr('Phải lội qua khúc sông đang lên.'), 8, [tr('Qua được, khô ráo.'), {}], [tr('Bị cuốn, mất 2 máu.'), { hp: -2 }]),
      luck(tr('Bà lái đò'), tr('Con đò nan cập bến, bà lái cười móm mém.'), [tr('Đò lật, cả đội mất 2 máu.'), { hp: -2 }], [tr('Sang sông yên ổn.'), {}], [tr('Bà biếu nồi cá kho, hồi 4 máu.'), { hp: 4 }]),
      choice(tr('Mẻ lưới'), tr('Lưới ai bỏ quên đang giật liên hồi.'), [tr('Kéo lên'), tr('Được cả rương: mỗi người 2 vàng, bị cá quẫy mất 1 máu.'), { gold: 2, hp: -1 }], [tr('Để yên'), tr('Lòng nhẹ tênh, hồi 1 máu.'), { hp: 1 }]),
      luck(tr('Chợ nổi'), tr('Ghe thuyền tụ họp mua bán rộn ràng.'), [tr('Mất cắp, cả đội mất 1 vàng.'), { gold: -1 }], [tr('Ăn bát bún, hồi 2 máu.'), { hp: 2 }], [tr('Mua hớ mà hoá hời: một bảo vật.'), { item: true }]),
      each(tr('Đỉa đói'), tr('Bãi lầy lúc nhúc đỉa.'), 9, [tr('Nhảy qua gọn, nhặt được 1 vàng.'), { gold: 1 }], [tr('Bị đỉa bám, mất 2 máu.'), { hp: -2 }]),
      choice(tr('Miếu thuỷ thần'), tr('Ngôi miếu nhỏ còn hương khói.'), [tr('Thắp hương'), tr('Lòng thành được phù hộ: hồi 3 máu.'), { hp: 3 }], [tr('Lấy tiền công đức'), tr('Mỗi người được 2 vàng và bị phạt mất 2 máu.'), { gold: 2, hp: -2 }]),
    ],
    monsters: [
      { name: tr('Cá sấu già'), art: 'sau', hp: 5, hits: hits(4, [8, tr('quật đuôi'), 2], [tr('ngoạm'), 4]), gold: 2, tough: 'chem', weak: 'meo', story: tr('Khúc gỗ trôi bỗng há mõm đầy răng.'), win: tr('Cá sấu lặn mất tăm.') },
      { name: tr('Ma da'), art: 'ma', hp: 4, hits: hits(3, [8, tr('kéo chân'), 2], [tr('dìm nước'), 3]), gold: 1, item: true, weak: 'phep', story: tr('Bàn tay lạnh ngắt thò lên từ mặt nước.'), win: tr('Ma da siêu thoát, để lại kỷ vật.') },
      { name: tr('Cua khổng lồ'), art: 'cua', hp: 5, hits: hits(3, [8, tr('kẹp'), 2], [tr('đè'), 3]), gold: 3, weak: 'meo', story: tr('Đôi càng to bằng cối xay chắn bến.'), win: tr('Cua lật ngửa, chịu thua.') },
    ],
  },
  {
    name: tr('Đầm Sương'), color: '#6b3a5e',
    cards: [
      luck(tr('Ma trơi'), tr('Đốm lửa xanh chập chờn dẫn lối.'), [tr('Lạc vào bãi gai, mất 2 máu.'), { hp: -2 }], [tr('Đốm lửa tắt ngấm.'), {}], [tr('Lửa dẫn tới hũ của chôn: mỗi người 2 vàng.'), { gold: 2 }]),
      each(tr('Sương mê'), tr('Sương đặc quánh, nghe như có ai gọi tên.'), 10, [tr('Tỉnh táo, nhặt được 1 vàng.'), { gold: 1 }], [tr('Lạc bước, mất 2 máu.'), { hp: -2 }]),
      choice(tr('Quán trọ đêm'), tr('Giữa đầm lại có quán sáng đèn.'), [tr('Vào trọ'), tr('Ngủ say hồi 4 máu, sáng ra mất 1 vàng.'), { hp: 4, gold: -1 }], [tr('Ngủ ngoài trời'), tr('Muỗi đốt cả đêm, mất 1 máu.'), { hp: -1 }]),
      luck(tr('Sen nghìn cánh'), tr('Một đoá sen toả sáng giữa đầm.'), [tr('Bùn lún, cả đội mất 1 máu.'), { hp: -1 }], [tr('Hương sen dịu, hồi 3 máu.'), { hp: 3 }], [tr('Trong sen có bảo vật.'), { item: true }]),
      each(tr('Rễ quấn'), tr('Rễ lục bình quấn lấy cổ chân.'), 8, [tr('Gỡ nhanh, không sao.'), {}], [tr('Ngã sóng soài, mất 2 máu.'), { hp: -2 }]),
      choice(tr('Người bán bùa'), tr('Gã lạ mặt chào mời lá bùa hộ thân.'), [tr('Nhận bùa'), tr('Bùa thật! Được một bảo vật, mỗi người mất 1 vàng.'), { item: true, gold: -1 }], [tr('Đuổi đi'), tr('Gã ném nắm tro rồi biến mất, mất 1 máu.'), { hp: -1 }]),
    ],
    monsters: [
      { name: tr('Cáo lửa'), art: 'cao', hp: 4, hits: hits(3, [8, tr('quào'), 2], [tr('phun lửa'), 3]), gold: 2, story: tr('Con cáo đuôi cháy rực chặn đường.'), win: tr('Cáo lửa hoá làn khói.') },
      { name: tr('Bóng ma đầm'), art: 'ma', hp: 5, hits: hits(4, [8, tr('rờ gáy'), 2], [tr('hút hồn'), 3]), gold: 2, tough: 'chem', weak: 'phep', story: tr('Tấm áo trắng trôi là là trên mặt nước.'), win: tr('Bóng ma tan theo sương.') },
      { name: tr('Cóc tía'), art: 'coc', hp: 4, hits: hits(3, [8, tr('phóng lưỡi'), 2], [tr('phun độc'), 3]), gold: 1, item: true, weak: 'chem', story: tr('Con cóc to như cái chum phồng mang.'), win: tr('Cóc tía nhả ra món đồ nó nuốt.') },
    ],
  },
];

export interface Boss extends Monster {
  region: number;
  intro: string;
  /** Ba ải gác, mở ở cuối ba vùng đầu. */
  gates: (Monster | Card)[];
}

export const BOSSES: Boss[] = [
  {
    name: tr('Chằn Tinh'), art: 'chan', region: 0, hp: 15, gold: 0, weak: 'chem',
    hits: hits(2, [7, tr('vả'), 2], ['nhai', 4]),
    intro: tr('Chằn Tinh chiếm miếu trong Rừng Già, đòi làng mỗi năm nộp một mạng.'),
    story: tr('Cửa miếu bật tung. Chằn Tinh chui ra, miệng đỏ lòm.'), win: tr('Chằn Tinh ngã rạp. Từ nay làng khỏi phải nộp mạng.'),
    gates: [
      { name: tr('Lính chằn'), art: 'chan', hp: 5, hits: hits(3, [8, tr('đâm giáo'), 2], [tr('bổ chuỳ'), 3]), gold: 2, story: tr('Tên lính đầu trâu đứng gác ngã ba.'), win: tr('Lính chằn quăng giáo bỏ chạy.') },
      each(tr('Bẫy hầm chông'), tr('Lá khô phủ kín một dãy hầm của bọn chằn.'), 10, [tr('Nhảy qua, lượm được 2 vàng.'), { gold: 2 }], [tr('Sụp hầm, mất 3 máu.'), { hp: -3 }]),
      { name: tr('Hổ xám canh miếu'), art: 'cao', hp: 7, hits: hits(3, [8, tr('tát'), 2], [tr('vồ'), 4]), gold: 3, item: true, weak: 'meo', story: tr('Con hổ nằm chắn trước thềm miếu.'), win: tr('Hổ xám cúi đầu nhường đường.') },
    ],
  },
  {
    name: tr('Đại Bàng Tinh'), art: 'chim', region: 1, hp: 14, gold: 0, weak: 'meo',
    hits: hits(2, [7, tr('mổ'), 2], [tr('quắp rồi thả'), 4]),
    intro: tr('Đại Bàng Tinh quắp người về hang trên Núi Đá.'),
    story: tr('Bóng cánh che kín mặt trời. Đại Bàng Tinh sà xuống.'), win: tr('Đại Bàng Tinh gãy cánh. Người bị bắt được về nhà.'),
    gates: [
      { name: tr('Quạ đen đưa tin'), art: 'chim', hp: 4, hits: hits(4, [8, tr('mổ'), 2], [tr('cào mặt'), 3]), gold: 2, story: tr('Đàn quạ kêu inh ỏi báo cho chủ.'), win: tr('Quạ tan tác.') },
      luck(tr('Thang dây'), tr('Thang dây cũ là lối duy nhất lên đỉnh.'), [tr('Đứt một nhịp, cả đội mất 3 máu.'), { hp: -3 }], [tr('Leo trầy trật, mất 1 máu.'), { hp: -1 }], [tr('Lên tới nơi còn thấy đồ người trước để lại.'), { item: true }]),
      { name: tr('Trăn giữ hang'), art: 'ran', hp: 7, hits: hits(3, [8, tr('đớp'), 2], [tr('siết'), 4]), gold: 3, item: true, weak: 'chem', story: tr('Con trăn cuộn kín miệng hang.'), win: tr('Trăn buông mình rơi xuống vực.') },
    ],
  },
  {
    name: tr('Thuồng Luồng'), art: 'luong', region: 2, hp: 16, gold: 0, weak: 'phep', tough: 'chem',
    hits: hits(3, [7, tr('quật đuôi'), 2], [tr('cuốn xoáy'), 4]),
    intro: tr('Thuồng Luồng dâng nước ở Bến Sông, sắp nhấn chìm cả vùng.'),
    story: tr('Mặt sông dựng thành tường. Thuồng Luồng ngóc đầu.'), win: tr('Nước rút. Thuồng Luồng trốn biệt xuống vực sâu.'),
    gates: [
      { name: tr('Rái cá thành tinh'), art: 'khi', hp: 4, hits: hits(3, [8, tr('cắn'), 2], [tr('tát nước'), 3]), gold: 2, story: tr('Con rái cá đội nón đòi tiền mãi lộ.'), win: tr('Rái cá xin tha, trả lại tiền.') },
      choice(tr('Đê sắp vỡ'), tr('Con đê rạn một đường dài.'), [tr('Ở lại đắp đê'), tr('Kiệt sức, mất 2 máu; dân làng tặng một bảo vật.'), { hp: -2, item: true }], [tr('Chạy cho kịp'), tr('Nước đuổi sau lưng, mất 1 máu.'), { hp: -1 }]),
      { name: tr('Tướng tôm'), art: 'cua', hp: 7, hits: hits(3, [8, tr('đâm càng'), 2], [tr('búng ngàn cân'), 4]), gold: 3, item: true, weak: 'meo', story: tr('Vị tướng giáp đỏ cản cửa thuỷ phủ.'), win: tr('Tướng tôm gãy càng, lui quân.') },
    ],
  },
  {
    name: tr('Hồ Ly Chín Đuôi'), art: 'cao', region: 3, hp: 14, gold: 0, weak: 'chem', tough: 'phep',
    hits: hits(2, [7, tr('quất đuôi'), 2], [tr('mê hoặc'), 4]),
    intro: tr('Hồ Ly Chín Đuôi giăng sương ở Đầm Sương, ai vào cũng quên đường về.'),
    story: tr('Chín cái đuôi xoè ra trong sương trắng.'), win: tr('Sương tan. Người lạc lần lượt tỉnh dậy tìm đường về.'),
    gates: [
      { name: tr('Cô gái áo trắng'), art: 'ma', hp: 4, hits: hits(3, [8, tr('cào'), 2], [tr('khóc than'), 3]), gold: 2, weak: 'meo', story: tr('Cô gái ngồi khóc bên đường bỗng quay lại, không có mặt.'), win: tr('Chỉ còn manh áo rơi.') },
      each(tr('Gương ảo ảnh'), tr('Mặt nước soi ra điều mỗi người sợ nhất.'), 11, [tr('Vững lòng, được 2 vàng.'), { gold: 2 }], [tr('Hoảng hồn, mất 3 máu.'), { hp: -3 }]),
      { name: tr('Cáo đàn'), art: 'soi', hp: 7, hits: hits(3, [8, tr('cắn'), 2], [tr('xúm lại'), 4]), gold: 3, item: true, story: tr('Cả bầy cáo vây thành vòng tròn.'), win: tr('Con đầu đàn chạy, cả bầy tan.') },
    ],
  },
];

export interface Item { name: string; dmg?: number; block?: boolean; note: string }
const item = (name: string, dmg?: number): Item => (dmg
  ? { name, dmg, note: tr('Đòn trúng làm quái mất thêm {0} máu.', dmg) }
  : { name, block: true, note: tr('Chặn trọn một đòn phản của quái.') });

/** Bộ 12 bảo vật. */
export const ITEMS: Item[] = [
  item(tr('Dao phay'), 1), item(tr('Muối ớt'), 1), item(tr('Tỏi lý sơn'), 1), item(tr('Roi dâu'), 1), item(tr('Pháo tép'), 1),
  item(tr('Cung thần'), 2), item(tr('Gươm mẻ'), 2), item(tr('Niêu lửa'), 2),
  item(tr('Nón lá ba tầm')), item(tr('Gương bát quái')), item(tr('Áo tơi')), item(tr('Bùa hộ mệnh')),
];
