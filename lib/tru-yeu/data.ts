// Trừ yêu: nhân vật, yêu quái, chuyện dọc đường và bảo vật. Toàn bộ tự đặt, mượn hình tượng dân gian.

export type Kind = 'chem' | 'phep' | 'meo';
export const KINDS: Record<Kind, string> = { chem: 'Sức', phep: 'Phép', meo: 'Mẹo' };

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
    name: 'Chú Tiều', role: 'Sức vóc hơn người', color: '#f0898a',
    styles: [
      { name: 'Búa rừng', attacks: [hit('Bổ củi', 'chem', 7, 2), hit('Bổ trời giáng', 'chem', 13, 3, true), free('Tiện gì quật nấy')] },
      { name: 'Đòn gánh', attacks: [hit('Phang ngang', 'chem', 6, 2), hit('Quét trụ', 'meo', 11, 2, true), free('Múa đòn gánh')] },
    ],
    specials: [
      { name: 'Dồn sức', note: 'Chắc chắn trúng, quái mất 3 máu.', dmg: 3 },
      { name: 'Đỡ đòn', note: 'Quái mất 1 máu và không phản đòn 2 lần.', dmg: 1, stun: 2 },
    ],
  },
  {
    name: 'Thầy Pháp', role: 'Bùa chú và sấm sét', color: '#8fc4ee',
    styles: [
      { name: 'Bùa lửa', attacks: [hit('Đốm lửa', 'phep', 7, 2), hit('Hoả phù', 'phep', 14, 4), free('Vẽ bùa tại chỗ')] },
      { name: 'Kiếm gỗ đào', attacks: [hit('Gõ kiếm', 'chem', 6, 2), hit('Trấn yểm', 'phep', 12, 2, true), free('Đọc chú bừa')] },
    ],
    specials: [
      { name: 'Gọi sấm', note: 'Chắc chắn trúng, quái mất 2 máu và không phản đòn.', dmg: 2, stun: 1 },
      { name: 'Bùa bình an', note: 'Cả đội hồi 2 máu.', healAll: 2 },
    ],
  },
  {
    name: 'Cô Đào', role: 'Tiếng hát cứu người', color: '#f5d372',
    styles: [
      { name: 'Đàn nguyệt', attacks: [hit('Gảy chói tai', 'phep', 7, 2), hit('Đứt dây đoạt phách', 'phep', 13, 3, true), free('Hát đối với yêu')] },
      { name: 'Quạt sắt', attacks: [hit('Vỗ quạt', 'chem', 6, 2), hit('Xoè quạt chém', 'chem', 13, 3), free('Múa mê hồn')] },
    ],
    specials: [
      { name: 'Khúc hồi sinh', note: 'Người trong trận còn ít máu nhất hồi 6 máu.', healOne: 6 },
      { name: 'Hát ru', note: 'Quái ngủ gật: không phản đòn 3 lần.', stun: 3 },
    ],
  },
  {
    name: 'Tí Nhanh', role: 'Lanh tay, lắm mẹo', color: '#9bd8a4',
    styles: [
      { name: 'Ná thun', attacks: [hit('Bắn sỏi', 'meo', 7, 2), hit('Nhắm vào mắt', 'meo', 13, 3, true), free('Bày trò lừa')] },
      { name: 'Dao găm', attacks: [hit('Đâm lén', 'chem', 8, 2), hit('Song đao', 'chem', 14, 4), free('Trèo lên lưng quái')] },
    ],
    specials: [
      { name: 'Đánh úp', note: 'Chắc chắn trúng, quái mất 2 máu, bạn được 1 vàng.', dmg: 2, gold: 1 },
      { name: 'Móc túi', note: 'Bạn được 2 vàng, quái không phản đòn.', gold: 2, stun: 1 },
    ],
  },
];

/** Tay nải mỗi người mang theo, chỉ để gợi ý cách bày đòn tự nghĩ. */
export const PACKS = ['cuộn dây thừng', 'hũ mắm tôm', 'gương đồng', 'ống sáo trúc', 'túi vôi bột', 'cái nơm cá', 'chùm pháo tép', 'nắm xôi nếp'];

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
  { upTo: miss, name: 'đánh hụt', dmg: 0 },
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
  title, story, kind: 'dm', ask: 'Người kể đổ xúc xắc 10 mặt.',
  bands: [
    { upTo: 3, text: bad[0], effect: bad[1] },
    { upTo: 7, text: mid[0], effect: mid[1] },
    { upTo: 10, text: good[0], effect: good[1] },
  ],
});
/** Ai cũng phải tự đổ d20, được hay mất tính riêng từng người. */
const each = (title: string, story: string, need: number, ok: [string, Effect], fail: [string, Effect]): Card => ({
  title, story, kind: 'each', ask: `Mỗi người tự đổ xúc xắc 20 mặt, cần từ ${need} trở lên.`, need, ok, fail,
});
/** Cả đội bàn rồi chọn. */
const choice = (title: string, story: string, ...options: [string, string, Effect][]): Card => ({
  title, story, kind: 'choice', ask: 'Cả đội bàn nhau rồi chọn một.',
  options: options.map(([label, text, effect]) => ({ label, text, effect })),
});

export interface Region { name: string; color: string; cards: Card[]; monsters: Monster[] }

export const REGIONS: Region[] = [
  {
    name: 'Rừng Già', color: '#3c7a4b',
    cards: [
      each('Cầu khỉ', 'Cây cầu tre vắt qua vực đung đưa trong gió.', 7, ['Qua êm.', {}], ['Trượt chân, mất 2 máu.', { hp: -2 }]),
      luck('Nấm lạ', 'Một vạt nấm đỏ chót mọc quanh gốc đa.', ['Nấm độc! Cả đội mất 2 máu.', { hp: -2 }], ['Chẳng ai dám ăn.', {}], ['Nấm quý, cả đội hồi 3 máu.', { hp: 3 }]),
      choice('Tiếng kêu cứu', 'Có người kêu cứu trong bụi gai.', ['Chui vào cứu', 'Gai cào xước, mỗi người mất 1 máu nhưng được tạ ơn 2 vàng.', { hp: -1, gold: 2 }], ['Đi tiếp', 'Đường rừng lại im ắng.', {}]),
      luck('Ông tiều già', 'Một ông lão ngồi mài rìu bên đường.', ['Ông chỉ nhầm lối, cả đội mất 1 máu.', { hp: -1 }], ['Ông mời nước vối, hồi 2 máu.', { hp: 2 }], ['Ông tặng một bảo vật.', { item: true }]),
      each('Ong vò vẽ', 'Đàn ong ào ra từ tổ to bằng cái thúng.', 9, ['Chạy kịp, còn vớ được tảng mật bán 1 vàng.', { gold: 1 }], ['Bị đốt, mất 2 máu.', { hp: -2 }]),
      choice('Suối trong', 'Con suối mát rượi, đáy lấp lánh.', ['Nghỉ chân', 'Cả đội hồi 3 máu.', { hp: 3 }], ['Đãi vàng', 'Mỗi người được 1 vàng, lưng mỏi nhừ: mất 1 máu.', { gold: 1, hp: -1 }]),
    ],
    monsters: [
      { name: 'Sói mắt đỏ', art: 'soi', hp: 4, hits: hits(3, [7, 'cắn', 2], ['vồ cổ', 3]), gold: 2, story: 'Đôi mắt đỏ rực hiện ra sau bụi rậm.', win: 'Con sói cụp đuôi trốn mất.' },
      { name: 'Ma cây', art: 'cay', hp: 5, hits: hits(4, [8, 'quất rễ', 2], ['siết chặt', 3]), gold: 2, weak: 'phep', story: 'Gốc cổ thụ mở mắt, rễ trồi lên khỏi đất.', win: 'Ma cây đứng im, lại thành gỗ mục.' },
      { name: 'Rắn hổ chúa', art: 'ran', hp: 4, hits: hits(3, [8, 'đớp', 2], ['phun nọc', 3]), gold: 1, item: true, weak: 'chem', story: 'Cái bành to bằng nón lá dựng lên giữa lối.', win: 'Rắn chúa để lại viên ngọc rồi trườn đi.' },
    ],
  },
  {
    name: 'Núi Đá', color: '#9a6a14',
    cards: [
      each('Đá lở', 'Ầm ầm, đá tảng lăn từ đỉnh xuống.', 9, ['Né được hết.', {}], ['Bị đá đập trúng, mất 2 máu.', { hp: -2 }]),
      luck('Hang dơi', 'Lối tắt chui qua một cái hang tối om.', ['Dơi ùa ra, cả đội mất 2 máu.', { hp: -2 }], ['Qua hang bình yên.', {}], ['Đáy hang có hũ vàng, mỗi người 2 vàng.', { gold: 2 }]),
      choice('Vách đứng', 'Phải vượt vách đá chắn ngang.', ['Leo thẳng', 'Tay toạc máu, mất 2 máu, lượm được 2 vàng trên đỉnh.', { hp: -2, gold: 2 }], ['Đi vòng', 'Xa nhưng an toàn, mệt mất 1 máu.', { hp: -1 }]),
      luck('Thợ rèn ẩn cư', 'Tiếng búa vọng ra từ lều đá.', ['Lò nổ, cả đội mất 1 máu.', { hp: -1 }], ['Bác thợ cho ăn cơm, hồi 2 máu.', { hp: 2 }], ['Bác tặng một bảo vật.', { item: true }]),
      each('Gió hú', 'Gió thốc mạnh như muốn cuốn người xuống vực.', 8, ['Bám chắc, nhặt được 1 vàng.', { gold: 1 }], ['Ngã đập gối, mất 2 máu.', { hp: -2 }]),
      choice('Cái bàn cờ đá', 'Hai tượng đá ngồi đánh cờ, mời một ván.', ['Ngồi đánh', 'Thắng ván cờ, được một bảo vật; ngồi lâu mỏi, mất 1 máu.', { item: true, hp: -1 }], ['Xin kiếu', 'Cả đội tranh thủ nghỉ, hồi 2 máu.', { hp: 2 }]),
    ],
    monsters: [
      { name: 'Khỉ đá', art: 'khi', hp: 4, hits: hits(3, [8, 'ném đá', 2], ['đấm', 3]), gold: 2, story: 'Một con khỉ bằng đá nhe răng cười.', win: 'Khỉ đá vỡ thành đống sỏi.' },
      { name: 'Dơi quỷ', art: 'doi', hp: 4, hits: hits(4, [8, 'hút máu', 2], ['rít thủng tai', 3]), gold: 1, item: true, weak: 'meo', story: 'Đôi cánh đen che kín miệng hang.', win: 'Dơi quỷ bay mất, đánh rơi đồ cướp được.' },
      { name: 'Người đá', art: 'da', hp: 5, hits: hits(5, [8, 'gạt tay', 2], ['giậm đất', 4]), gold: 3, tough: 'chem', weak: 'phep', story: 'Vách núi cựa mình đứng dậy.', win: 'Người đá rã ra, lộ mạch vàng.' },
    ],
  },
  {
    name: 'Bến Sông', color: '#23466b',
    cards: [
      each('Nước xiết', 'Phải lội qua khúc sông đang lên.', 8, ['Qua được, khô ráo.', {}], ['Bị cuốn, mất 2 máu.', { hp: -2 }]),
      luck('Bà lái đò', 'Con đò nan cập bến, bà lái cười móm mém.', ['Đò lật, cả đội mất 2 máu.', { hp: -2 }], ['Sang sông yên ổn.', {}], ['Bà biếu nồi cá kho, hồi 4 máu.', { hp: 4 }]),
      choice('Mẻ lưới', 'Lưới ai bỏ quên đang giật liên hồi.', ['Kéo lên', 'Được cả rương: mỗi người 2 vàng, bị cá quẫy mất 1 máu.', { gold: 2, hp: -1 }], ['Để yên', 'Lòng nhẹ tênh, hồi 1 máu.', { hp: 1 }]),
      luck('Chợ nổi', 'Ghe thuyền tụ họp mua bán rộn ràng.', ['Mất cắp, cả đội mất 1 vàng.', { gold: -1 }], ['Ăn bát bún, hồi 2 máu.', { hp: 2 }], ['Mua hớ mà hoá hời: một bảo vật.', { item: true }]),
      each('Đỉa đói', 'Bãi lầy lúc nhúc đỉa.', 9, ['Nhảy qua gọn, nhặt được 1 vàng.', { gold: 1 }], ['Bị đỉa bám, mất 2 máu.', { hp: -2 }]),
      choice('Miếu thuỷ thần', 'Ngôi miếu nhỏ còn hương khói.', ['Thắp hương', 'Lòng thành được phù hộ: hồi 3 máu.', { hp: 3 }], ['Lấy tiền công đức', 'Mỗi người được 2 vàng và bị phạt mất 2 máu.', { gold: 2, hp: -2 }]),
    ],
    monsters: [
      { name: 'Cá sấu già', art: 'sau', hp: 5, hits: hits(4, [8, 'quật đuôi', 2], ['ngoạm', 4]), gold: 2, tough: 'chem', weak: 'meo', story: 'Khúc gỗ trôi bỗng há mõm đầy răng.', win: 'Cá sấu lặn mất tăm.' },
      { name: 'Ma da', art: 'ma', hp: 4, hits: hits(3, [8, 'kéo chân', 2], ['dìm nước', 3]), gold: 1, item: true, weak: 'phep', story: 'Bàn tay lạnh ngắt thò lên từ mặt nước.', win: 'Ma da siêu thoát, để lại kỷ vật.' },
      { name: 'Cua khổng lồ', art: 'cua', hp: 5, hits: hits(3, [8, 'kẹp', 2], ['đè', 3]), gold: 3, weak: 'meo', story: 'Đôi càng to bằng cối xay chắn bến.', win: 'Cua lật ngửa, chịu thua.' },
    ],
  },
  {
    name: 'Đầm Sương', color: '#6b3a5e',
    cards: [
      luck('Ma trơi', 'Đốm lửa xanh chập chờn dẫn lối.', ['Lạc vào bãi gai, mất 2 máu.', { hp: -2 }], ['Đốm lửa tắt ngấm.', {}], ['Lửa dẫn tới hũ của chôn: mỗi người 2 vàng.', { gold: 2 }]),
      each('Sương mê', 'Sương đặc quánh, nghe như có ai gọi tên.', 10, ['Tỉnh táo, nhặt được 1 vàng.', { gold: 1 }], ['Lạc bước, mất 2 máu.', { hp: -2 }]),
      choice('Quán trọ đêm', 'Giữa đầm lại có quán sáng đèn.', ['Vào trọ', 'Ngủ say hồi 4 máu, sáng ra mất 1 vàng.', { hp: 4, gold: -1 }], ['Ngủ ngoài trời', 'Muỗi đốt cả đêm, mất 1 máu.', { hp: -1 }]),
      luck('Sen nghìn cánh', 'Một đoá sen toả sáng giữa đầm.', ['Bùn lún, cả đội mất 1 máu.', { hp: -1 }], ['Hương sen dịu, hồi 3 máu.', { hp: 3 }], ['Trong sen có bảo vật.', { item: true }]),
      each('Rễ quấn', 'Rễ lục bình quấn lấy cổ chân.', 8, ['Gỡ nhanh, không sao.', {}], ['Ngã sóng soài, mất 2 máu.', { hp: -2 }]),
      choice('Người bán bùa', 'Gã lạ mặt chào mời lá bùa hộ thân.', ['Nhận bùa', 'Bùa thật! Được một bảo vật, mỗi người mất 1 vàng.', { item: true, gold: -1 }], ['Đuổi đi', 'Gã ném nắm tro rồi biến mất, mất 1 máu.', { hp: -1 }]),
    ],
    monsters: [
      { name: 'Cáo lửa', art: 'cao', hp: 4, hits: hits(3, [8, 'quào', 2], ['phun lửa', 3]), gold: 2, story: 'Con cáo đuôi cháy rực chặn đường.', win: 'Cáo lửa hoá làn khói.' },
      { name: 'Bóng ma đầm', art: 'ma', hp: 5, hits: hits(4, [8, 'rờ gáy', 2], ['hút hồn', 3]), gold: 2, tough: 'chem', weak: 'phep', story: 'Tấm áo trắng trôi là là trên mặt nước.', win: 'Bóng ma tan theo sương.' },
      { name: 'Cóc tía', art: 'coc', hp: 4, hits: hits(3, [8, 'phóng lưỡi', 2], ['phun độc', 3]), gold: 1, item: true, weak: 'chem', story: 'Con cóc to như cái chum phồng mang.', win: 'Cóc tía nhả ra món đồ nó nuốt.' },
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
    name: 'Chằn Tinh', art: 'chan', region: 0, hp: 15, gold: 0, weak: 'chem',
    hits: hits(2, [7, 'vả', 2], ['nhai', 4]),
    intro: 'Chằn Tinh chiếm miếu trong Rừng Già, đòi làng mỗi năm nộp một mạng.',
    story: 'Cửa miếu bật tung. Chằn Tinh chui ra, miệng đỏ lòm.', win: 'Chằn Tinh ngã rạp. Từ nay làng khỏi phải nộp mạng.',
    gates: [
      { name: 'Lính chằn', art: 'chan', hp: 5, hits: hits(3, [8, 'đâm giáo', 2], ['bổ chuỳ', 3]), gold: 2, story: 'Tên lính đầu trâu đứng gác ngã ba.', win: 'Lính chằn quăng giáo bỏ chạy.' },
      each('Bẫy hầm chông', 'Lá khô phủ kín một dãy hầm của bọn chằn.', 10, ['Nhảy qua, lượm được 2 vàng.', { gold: 2 }], ['Sụp hầm, mất 3 máu.', { hp: -3 }]),
      { name: 'Hổ xám canh miếu', art: 'cao', hp: 7, hits: hits(3, [8, 'tát', 2], ['vồ', 4]), gold: 3, item: true, weak: 'meo', story: 'Con hổ nằm chắn trước thềm miếu.', win: 'Hổ xám cúi đầu nhường đường.' },
    ],
  },
  {
    name: 'Đại Bàng Tinh', art: 'chim', region: 1, hp: 14, gold: 0, weak: 'meo',
    hits: hits(2, [7, 'mổ', 2], ['quắp rồi thả', 4]),
    intro: 'Đại Bàng Tinh quắp người về hang trên Núi Đá.',
    story: 'Bóng cánh che kín mặt trời. Đại Bàng Tinh sà xuống.', win: 'Đại Bàng Tinh gãy cánh. Người bị bắt được về nhà.',
    gates: [
      { name: 'Quạ đen đưa tin', art: 'chim', hp: 4, hits: hits(4, [8, 'mổ', 2], ['cào mặt', 3]), gold: 2, story: 'Đàn quạ kêu inh ỏi báo cho chủ.', win: 'Quạ tan tác.' },
      luck('Thang dây', 'Thang dây cũ là lối duy nhất lên đỉnh.', ['Đứt một nhịp, cả đội mất 3 máu.', { hp: -3 }], ['Leo trầy trật, mất 1 máu.', { hp: -1 }], ['Lên tới nơi còn thấy đồ người trước để lại.', { item: true }]),
      { name: 'Trăn giữ hang', art: 'ran', hp: 7, hits: hits(3, [8, 'đớp', 2], ['siết', 4]), gold: 3, item: true, weak: 'chem', story: 'Con trăn cuộn kín miệng hang.', win: 'Trăn buông mình rơi xuống vực.' },
    ],
  },
  {
    name: 'Thuồng Luồng', art: 'luong', region: 2, hp: 16, gold: 0, weak: 'phep', tough: 'chem',
    hits: hits(3, [7, 'quật đuôi', 2], ['cuốn xoáy', 4]),
    intro: 'Thuồng Luồng dâng nước ở Bến Sông, sắp nhấn chìm cả vùng.',
    story: 'Mặt sông dựng thành tường. Thuồng Luồng ngóc đầu.', win: 'Nước rút. Thuồng Luồng trốn biệt xuống vực sâu.',
    gates: [
      { name: 'Rái cá thành tinh', art: 'khi', hp: 4, hits: hits(3, [8, 'cắn', 2], ['tát nước', 3]), gold: 2, story: 'Con rái cá đội nón đòi tiền mãi lộ.', win: 'Rái cá xin tha, trả lại tiền.' },
      choice('Đê sắp vỡ', 'Con đê rạn một đường dài.', ['Ở lại đắp đê', 'Kiệt sức, mất 2 máu; dân làng tặng một bảo vật.', { hp: -2, item: true }], ['Chạy cho kịp', 'Nước đuổi sau lưng, mất 1 máu.', { hp: -1 }]),
      { name: 'Tướng tôm', art: 'cua', hp: 7, hits: hits(3, [8, 'đâm càng', 2], ['búng ngàn cân', 4]), gold: 3, item: true, weak: 'meo', story: 'Vị tướng giáp đỏ cản cửa thuỷ phủ.', win: 'Tướng tôm gãy càng, lui quân.' },
    ],
  },
  {
    name: 'Hồ Ly Chín Đuôi', art: 'cao', region: 3, hp: 14, gold: 0, weak: 'chem', tough: 'phep',
    hits: hits(2, [7, 'quất đuôi', 2], ['mê hoặc', 4]),
    intro: 'Hồ Ly Chín Đuôi giăng sương ở Đầm Sương, ai vào cũng quên đường về.',
    story: 'Chín cái đuôi xoè ra trong sương trắng.', win: 'Sương tan. Người lạc lần lượt tỉnh dậy tìm đường về.',
    gates: [
      { name: 'Cô gái áo trắng', art: 'ma', hp: 4, hits: hits(3, [8, 'cào', 2], ['khóc than', 3]), gold: 2, weak: 'meo', story: 'Cô gái ngồi khóc bên đường bỗng quay lại, không có mặt.', win: 'Chỉ còn manh áo rơi.' },
      each('Gương ảo ảnh', 'Mặt nước soi ra điều mỗi người sợ nhất.', 11, ['Vững lòng, được 2 vàng.', { gold: 2 }], ['Hoảng hồn, mất 3 máu.', { hp: -3 }]),
      { name: 'Cáo đàn', art: 'soi', hp: 7, hits: hits(3, [8, 'cắn', 2], ['xúm lại', 4]), gold: 3, item: true, story: 'Cả bầy cáo vây thành vòng tròn.', win: 'Con đầu đàn chạy, cả bầy tan.' },
    ],
  },
];

export interface Item { name: string; dmg?: number; block?: boolean; note: string }
const item = (name: string, dmg?: number): Item => (dmg
  ? { name, dmg, note: `Đòn trúng làm quái mất thêm ${dmg} máu.` }
  : { name, block: true, note: 'Chặn trọn một đòn phản của quái.' });

/** Bộ 12 bảo vật. */
export const ITEMS: Item[] = [
  item('Dao phay', 1), item('Muối ớt', 1), item('Tỏi lý sơn', 1), item('Roi dâu', 1), item('Pháo tép', 1),
  item('Cung thần', 2), item('Gươm mẻ', 2), item('Niêu lửa', 2),
  item('Nón lá ba tầm'), item('Gương bát quái'), item('Áo tơi'), item('Bùa hộ mệnh'),
];
