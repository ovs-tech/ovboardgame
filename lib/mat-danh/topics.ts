// Chủ đề để máy chơi mật danh gợi ý và hiểu gợi ý. Từ trong bàn nối với chủ đề qua khái niệm tiếng Anh (CONCEPT_OF_VI, EN).
import { getLang, type Lang } from '../i18n';
import { CONCEPT_OF_VI, EN, POOL } from './words.ts';

export type Topic = { label: Record<Lang, string>; things: Set<string> };
const topic = (vi: string, en: string, zh: string, ja: string, things: string): Topic => ({
  label: { vi, en, zh, ja }, things: new Set(things.split(' ')),
});

export const TOPICS: Topic[] = [
  topic('nước', 'water', '水域', '水辺', 'sea river stream island boat ship fish shrimp crab turtle rain ice pond well tear paddy'),
  topic('bầu trời', 'sky', '天空', '空', 'moon star cloud sunshine wind rain thunder lightning bird airplane dragon phoenix butterfly'),
  topic('đêm', 'night', '夜晚', '夜', 'moon star dream bed lamp'),
  topic('nóng', 'hot', '炎热', '熱い', 'fire sunshine chili desert summer ginger firecracker lightning'),
  topic('lạnh', 'cold', '寒冷', '冷たい', 'ice snow wind'),
  topic('cây cối', 'plants', '植物', '植物', 'forest garden bamboo lotus paddy wheat corn potato coconut banana mango orange lime garlic ginger'),
  topic('nông trại', 'farm', '农场', '農場', 'paddy buffalo cow goat chicken duck pig farmer wheat corn potato village horse'),
  topic('vật nuôi', 'pets', '家畜', 'ペット', 'dog cat chicken duck pig cow goat horse buffalo'),
  topic('thú dữ', 'wild beasts', '猛兽', '猛獣', 'tiger elephant monkey snake bird turtle'),
  topic('côn trùng', 'insects', '昆虫', '虫', 'bee butterfly ant snail'),
  topic('hải sản', 'seafood', '海鲜', '海の幸', 'fish shrimp crab snail turtle sea fisherman'),
  topic('thần thoại', 'legend', '传说', '伝説', 'dragon phoenix king throne jade tiger pagoda lotus'),
  topic('đồ ăn', 'food', '食物', '食べ物', 'rice meal noodles bread dessert sauce salt sugar honey chili garlic ginger lime orange mango banana coconut potato corn fish shrimp crab chef kitchen'),
  topic('trái cây', 'fruit', '水果', '果物', 'lime orange mango banana coconut'),
  topic('gia vị', 'seasoning', '调味', '調味料', 'sauce salt sugar honey chili garlic ginger lime'),
  topic('ngọt', 'sweet', '甜味', '甘い', 'sugar honey dessert bread mango banana coconut'),
  topic('trong nhà', 'indoors', '室内', '室内', 'house window roof kitchen bed table chair lamp mirror clock'),
  topic('học đường', 'school', '校园', '学校', 'book notebook pen paper teacher pupil painting clock chair table'),
  topic('âm nhạc', 'music', '音乐', '音楽', 'zither drum flute trumpet singer festival laughter ear'),
  topic('quần áo', 'clothes', '穿戴', '身なり', 'hat shirt shoes scarf mirror'),
  topic('cơ thể', 'body', '身体', '体', 'heart hand foot eye ear mouth tooth hair blood bone tear'),
  topic('nghề nghiệp', 'jobs', '职业', '職業', 'teacher doctor farmer blacksmith fisherman singer actor pilot chef soldier king mandarin'),
  topic('hoàng gia', 'royal', '王室', '王室', 'king mandarin throne seal soldier sword shield gold jade tower'),
  topic('chiến trận', 'battle', '战场', '戦場', 'soldier sword bow shield flag firecracker tower blood'),
  topic('kho báu', 'treasure', '宝藏', '宝物', 'gold silver jade diamond money warehouse key seal'),
  topic('chùa chiền', 'shrines', '寺院', '寺社', 'temple pagoda tower well lotus flag firecracker mountain cave'),
  topic('đi lại', 'travel', '出行', '移動', 'road bridge boat car ship airplane pilot street key'),
  topic('thị trấn', 'town', '城镇', '町', 'market street bridge village house tower temple clock'),
  topic('thời tiết', 'weather', '天气', '天気', 'rain sunshine wind cloud thunder lightning snow ice'),
  topic('lễ hội', 'celebration', '庆典', 'お祝い', 'festival wedding firecracker flag drum singer spring summer laughter dessert'),
  topic('thiên nhiên', 'nature', '自然', '自然', 'sea mountain river forest stream island sand stone desert cave sunshine garden'),
  topic('cứng', 'hard', '坚硬', '硬い', 'stone bone tooth sword shield blacksmith diamond'),
  topic('bốn mùa', 'seasons', '四季', '季節', 'spring summer snow rain sunshine wind festival'),
];

/** Khái niệm của một từ trên bàn, theo ngôn ngữ đang chọn (từ lạ, như ván lưu từ ngôn ngữ khác: không có). */
export function conceptOf(word: string): string | undefined {
  const lang = getLang();
  if (lang === 'vi') return CONCEPT_OF_VI[word];
  const at = POOL.indexOf(word);
  return at < 0 ? undefined : EN[at];
}

/** Chủ đề mà một gợi ý đang gọi, nếu là gợi ý của máy (ở bất cứ ngôn ngữ nào). */
export const topicOf = (clue: string) => {
  const text = clue.trim().toLowerCase();
  return TOPICS.find((t) => Object.values(t.label).some((l) => l.toLowerCase() === text));
};
