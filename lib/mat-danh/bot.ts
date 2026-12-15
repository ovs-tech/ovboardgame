// Máy chơi mật danh: chơi đội Xanh, vừa làm đội trưởng (nhìn sơ đồ, gợi ý theo chủ đề) vừa làm người đoán
// (chỉ dựa vào gợi ý, không nhìn sơ đồ).
import type { Brain } from '../bot.ts';
import { spymaster, type State } from './rules.ts';
import { conceptOf, TOPICS, topicOf, type Topic } from './topics.ts';
import { getLang } from '../i18n';

/** Đội máy chơi. Máy ngồi ghế đội trưởng của đội này. */
export const BOT_TEAM = 1;

const NONE = -1;
const hashed = (n: number) => (n * 2654435761) % 997;

/** Các ô chưa lật thuộc chủ đề. */
const inTopic = (s: State, topic: Topic) =>
  s.words.flatMap((w, i) => (!s.shown[i] && topic.things.has(conceptOf(w) ?? '') ? [i] : []));

/** Chủ đề cho nhiều từ của đội mình nhất mà ít dính từ đội kia, thường dân, nhất là sát thủ. */
export function pickClue(s: State, team: number): { text: string; count: number } | null {
  const onBoard = new Set(s.words.filter((_, i) => !s.shown[i]).map((w) => w.toLowerCase()));
  let best: { text: string; count: number; score: number } | null = null;
  for (const topic of TOPICS) {
    const text = topic.label[getLang()];
    if (onBoard.has(text.toLowerCase())) continue; // gợi ý không được là từ trên bàn
    const cells = inTopic(s, topic);
    const mine = cells.filter((i) => s.key[i] === team).length;
    if (!mine) continue;
    const danger = cells.reduce((sum, i) => {
      const k = s.key[i]!;
      return sum + (k === 3 ? 100 : k === 1 - team ? 3 : k === 2 ? 1 : 0);
    }, 0);
    const score = mine * 2 - danger + hashed(topic.label.vi.length + mine) / 1000;
    if (!best || score > best.score) best = { text, count: Math.min(mine, 4), score };
  }
  return best && { text: best.text, count: best.count };
}

/** Đội máy đoán tiếp ô nào, chỉ nhìn gợi ý và chữ trên bàn. */
export function pickGuess(s: State): number | null {
  const open = s.words.flatMap((_, i) => (s.shown[i] ? [] : [i]));
  if (!open.length) return null;
  const topic = s.clue && topicOf(s.clue.text);
  const cells = topic ? inTopic(s, topic) : [];
  // Ưu tiên từ chỉ thuộc ít chủ đề: gợi ý của đội trưởng nhắm vào những từ đặc trưng hơn.
  const focus = (i: number) => TOPICS.filter((t) => t.things.has(conceptOf(s.words[i]!) ?? '')).length;
  const ranked = [...cells].sort((a, b) => focus(a) - focus(b) || a - b);
  return ranked[0] ?? null;
}

export const brain: Brain<State> = (s, isBot) => {
  if (s.over || s.team !== BOT_TEAM || !isBot(spymaster(BOT_TEAM))) return null;
  if (!s.clue) {
    // Chưa thấy sơ đồ (phòng chưa chia bài) thì chưa gợi ý được.
    if (s.key.some((k, i) => !s.shown[i] && k === NONE)) return null;
    const clue = pickClue(s, BOT_TEAM);
    return clue ? ['hint', clue.text, clue.count] : null;
  }
  const guessed = s.clue.count + 1 - s.left;
  if (guessed >= s.clue.count) return ['stop'];
  const cell = pickGuess(s);
  if (cell !== null) return ['guess', cell];
  if (guessed >= 1) return ['stop'];
  // Chưa đoán lần nào thì phải đoán: lấy ô đầu tiên còn lại.
  const first = s.shown.indexOf(false);
  return first < 0 ? null : ['guess', first];
};
