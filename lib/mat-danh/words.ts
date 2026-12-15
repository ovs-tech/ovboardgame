import { getLang } from '../i18n';

// Danh sách từ theo từng ngôn ngữ (đổi ngôn ngữ thì tải lại trang). Tiếng Việt viết liền một chuỗi
// tách theo dấu cách, nên từ ghép phải viết riêng ở PHRASES.
export const WORDS = (
  'biển núi sông rừng mưa nắng gió mây trăng sao lửa đá cát đảo suối ruộng vườn chợ phố làng cầu đường thuyền xe tàu máy bay ' +
  'nhà cửa sổ mái bếp giường bàn ghế đèn gương đồng hồ chìa khoá sách vở bút giấy tranh đàn trống sáo kèn nón áo giày khăn ' +
  'gạo cơm phở bún bánh chè mắm muối đường mật ớt tỏi gừng chanh cam xoài chuối dừa sen tre lúa ngô khoai ' +
  'trâu bò ngựa dê chó mèo gà vịt lợn cá tôm cua ốc rùa rắn rồng phượng hổ voi khỉ chim ong bướm kiến ' +
  'vua quan lính thầy trò bác sĩ nông dân thợ rèn ngư dân ca sĩ diễn viên phi công đầu bếp ' +
  'tim tay chân mắt tai miệng răng tóc máu xương giấc mơ tiếng cười nước mắt mùa xuân mùa hạ tết hội cưới ' +
  'vàng bạc ngọc kim cương tiền kho kiếm cung khiên pháo cờ ấn ngai tháp đình chùa giếng ao hang động sa mạc băng tuyết sấm chớp'
).split(' ');
// ponytail: tách theo dấu cách nên từ ghép phải viết riêng ở đây.
export const PHRASES = ['máy bay', 'cửa sổ', 'đồng hồ', 'chìa khoá', 'bác sĩ', 'nông dân', 'thợ rèn', 'ngư dân', 'ca sĩ', 'diễn viên', 'phi công', 'đầu bếp', 'giấc mơ', 'tiếng cười', 'nước mắt', 'mùa xuân', 'mùa hạ', 'kim cương', 'hang động', 'sa mạc'];
const parts = new Set(['máy', 'bay', 'sổ', 'đồng', 'hồ', 'chìa', 'khoá', 'bác', 'sĩ', 'nông', 'dân', 'thợ', 'rèn', 'ngư', 'ca', 'diễn', 'viên', 'phi', 'công', 'đầu', 'bếp', 'giấc', 'mơ', 'tiếng', 'cười', 'nước', 'mắt', 'mùa', 'xuân', 'hạ', 'cương', 'động', 'mạc']);
const VI = [...new Set([...WORDS.filter((w) => !parts.has(w)), ...PHRASES])];

// Cùng ý với danh sách tiếng Việt, dịch từng từ (tên riêng của Việt Nam giữ nguyên nghĩa phổ thông).
export const EN = ('sea mountain river forest rain sunshine wind cloud moon star fire stone sand island stream paddy garden market street village bridge road boat car ship airplane ' +
  'house window roof kitchen bed table chair lamp mirror clock key book notebook pen paper painting zither drum flute trumpet hat shirt shoes scarf ' +
  'rice meal noodles bread dessert sauce salt sugar honey chili garlic ginger lime orange mango banana coconut lotus bamboo wheat corn potato ' +
  'buffalo cow horse goat dog cat chicken duck pig fish shrimp crab snail turtle snake dragon phoenix tiger elephant monkey bird bee butterfly ant ' +
  'king mandarin soldier teacher pupil doctor farmer blacksmith fisherman singer actor pilot chef heart hand foot eye ear mouth tooth hair blood bone dream laughter tear spring summer festival wedding ' +
  'gold silver jade diamond money warehouse sword bow shield firecracker flag seal throne tower temple pagoda well pond cave desert ice snow thunder lightning').split(' ');
export const ZH = '海 山 河 森林 雨 阳光 风 云 月亮 星星 火 石头 沙子 岛 溪流 稻田 花园 集市 街道 村庄 桥 道路 小船 汽车 轮船 飞机 房子 窗户 屋顶 厨房 床 桌子 椅子 灯 镜子 钟表 钥匙 书 本子 笔 纸 画 古筝 鼓 笛子 喇叭 帽子 衣服 鞋 围巾 大米 米饭 米粉 糕点 甜汤 酱 盐 糖 蜂蜜 辣椒 大蒜 姜 柠檬 橙子 芒果 香蕉 椰子 莲花 竹子 小麦 玉米 土豆 水牛 奶牛 马 山羊 狗 猫 鸡 鸭 猪 鱼 虾 螃蟹 蜗牛 乌龟 蛇 龙 凤凰 老虎 大象 猴子 鸟 蜜蜂 蝴蝶 蚂蚁 国王 官员 士兵 老师 学生 医生 农民 铁匠 渔民 歌手 演员 飞行员 厨师 心脏 手 脚 眼睛 耳朵 嘴 牙齿 头发 血 骨头 梦 笑声 眼泪 春天 夏天 节日 婚礼 黄金 白银 玉 钻石 钱 仓库 剑 弓 盾 鞭炮 旗 印章 宝座 塔 庙宇 宝塔 水井 池塘 山洞 沙漠 冰 雪 雷 闪电'.split(' ');
export const JA = '海 山 川 森 雨 日差し 風 雲 月 星 火 石 砂 島 小川 田んぼ 庭 市場 通り 村 橋 道 舟 車 船 飛行機 家 窓 屋根 台所 ベッド 机 椅子 ランプ 鏡 時計 鍵 本 ノート ペン 紙 絵 琴 太鼓 笛 ラッパ 帽子 服 靴 マフラー 米 ごはん 麺 お菓子 ぜんざい たれ 塩 砂糖 はちみつ 唐辛子 ニンニク しょうが ライム オレンジ マンゴー バナナ ココナッツ 蓮 竹 小麦 トウモロコシ ジャガイモ 水牛 牛 馬 ヤギ 犬 猫 ニワトリ アヒル 豚 魚 エビ カニ カタツムリ 亀 ヘビ 竜 鳳凰 虎 象 猿 鳥 ミツバチ 蝶 アリ 王様 役人 兵士 先生 生徒 医者 農家 鍛冶屋 漁師 歌手 俳優 パイロット 料理人 心臓 手 足 目 耳 口 歯 髪 血 骨 夢 笑い声 涙 春 夏 祭り 結婚式 金 銀 翡翠 ダイヤモンド お金 倉庫 剣 弓 盾 爆竹 旗 印 玉座 塔 神社 仏塔 井戸 池 洞窟 砂漠 氷 雪 雷 稲妻'.split(' ');

/**
 * Mỗi từ ở mọi ngôn ngữ ứng với một khái niệm, viết bằng từ tiếng Anh (EN, ZH, JA cùng thứ tự từng từ),
 * để máy chơi cùng một bảng chủ đề cho mọi ngôn ngữ. Tiếng Việt lệch vị trí vì "bún" và "hội" không có từ riêng ở EN.
 */
const viConcept = (i: number) => (i <= 52 ? i : i === 53 ? 52 : i <= 125 ? i - 1 : i === 126 ? 124 : i - 2);
const tokens = WORDS.slice();
const merged: string[] = [];
for (let i = 0; i < tokens.length; i++) {
  const two = `${tokens[i]} ${tokens[i + 1]}`;
  if (PHRASES.includes(two)) { merged.push(two); i++; } else merged.push(tokens[i]!);
}
export const CONCEPT_OF_VI: Record<string, string> = {};
merged.forEach((w, i) => { CONCEPT_OF_VI[w] ??= EN[viConcept(i)]!; });
// Mảnh đầu của từ ghép không có trong `parts` (cửa, kim, hang) vẫn đứng riêng trong danh sách tiếng Việt: lấy nghĩa của từ ghép.
for (const phrase of PHRASES) CONCEPT_OF_VI[phrase.split(' ')[0]!] ??= CONCEPT_OF_VI[phrase]!;

export const POOL = { vi: VI, en: EN, zh: ZH, ja: JA }[getLang()];
