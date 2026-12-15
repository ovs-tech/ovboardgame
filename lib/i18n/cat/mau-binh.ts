// Bản dịch chữ của game "mau-binh" (en, zh, ja). Khoá là câu tiếng Việt gốc.
import type { Cat } from '.';

export default {
  "Mỗi người 13 lá, xếp thành chi 1 (5 lá), chi 2 (5 lá), chi 3 (3 lá). Chạm hai lá để đổi chỗ.": ["Everyone gets 13 cards and arranges them into hand 1 (5 cards), hand 2 (5 cards) and hand 3 (3 cards). Tap two cards to swap them.","每人 13 张牌，摆成第 1 墩（5 张）、第 2 墩（5 张）、第 3 墩（3 张）。点两张牌可交换位置。","全員13枚を、1組目（5枚）・2組目（5枚）・3組目（3枚）に並べます。2枚をタップして入れ替えます。"],
  "Chi 1 phải mạnh nhất, rồi tới chi 2, chi 3; ngược lại là binh lủng và không nộp được.": ["Hand 1 must be the strongest, then hand 2, then hand 3; otherwise it's a foul arrangement and can't be submitted.","第 1 墩必须最强，其次是第 2 墩、第 3 墩；否则是倒水，不能提交。","1組目が最強、次に2組目、3組目の順でなければなりません。そうでなければ配置ミスで提出できません。"],
  "Thứ tự: thùng phá sảnh > tứ quý > cù lũ > thùng > sảnh > sám > thú > đôi > mậu thầu. A-2-3-4-5 là sảnh lớn nhì.": ["Ranking: straight flush > four of a kind > full house > flush > straight > three of a kind > two pair > pair > high card. A-2-3-4-5 is the second-highest straight.","大小：同花顺 > 四条 > 葫芦 > 同花 > 顺子 > 三条 > 两对 > 一对 > 散牌。A-2-3-4-5 是第二大的顺子。","強さ：ストレートフラッシュ＞フォーカード＞フルハウス＞フラッシュ＞ストレート＞スリーカード＞ツーペア＞ワンペア＞ハイカード。A-2-3-4-5は2番目に強いストレート。"],
  "So từng chi với từng người, mỗi chi 1 điểm; thắng cả 3 chi thì gấp đôi.": ["Compare each hand against each opponent, 1 point per hand; winning all 3 hands doubles it.","每墩与每个对手比较，每墩 1 分；三墩全赢则翻倍。","組ごとに相手1人ずつと比べ、1組につき1点。3組すべて勝てば2倍。"],
  "Chưa tính tới trắng và điểm thưởng chi.": ["Naturals and hand bonuses aren't scored yet.","还没有计算天胡和墩奖励。","ナチュラルや組ボーナスはまだ計算しません。"],
  " · đã binh": [" · arranged"," · 已摆好"," · 並べ終わり"],
  "Chạm để cầm bài lên xếp": ["Tap to pick up your cards and arrange them","点一下拿起牌来摆","タップしてカードを持ち、並べる"],
  "{0} · trên xuống: chi 3, chi 2, chi 1": ["{0} · top to bottom: hand 3, hand 2, hand 1","{0} · 从上到下：第 3 墩、第 2 墩、第 1 墩","{0} · 上から：3組目、2組目、1組目"],
  "Binh lủng": ["Foul arrangement","倒水","配置ミス"],
  "Xếp giúp": ["Auto-arrange","自动摆牌","おまかせ並べ"],
  "Lật bài so chi": ["Reveal and compare hands","亮牌比墩","公開して組を比べる"],
  "Ai cũng cầm bài lên xếp rồi bấm Xong": ["Everyone picks up their cards, arranges them and presses Done","每人拿起牌摆好后按“完成”","全員がカードを持って並べ、「完了」を押します"],
  "Mậu binh": ["Mậu Binh (Chinese Poker)","十三张","マウビン（チャイニーズポーカー）"],
} satisfies Cat;
