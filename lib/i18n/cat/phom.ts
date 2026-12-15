// Bản dịch chữ của game "phom" (en, zh, ja). Khoá là câu tiếng Việt gốc.
import type { Cat } from '.';

export default {
  "Người đi trước 10 lá, người khác 9 lá. Phỏm: 3–4 lá cùng số, hoặc từ 3 lá liền nhau cùng chất (A nhỏ nhất).": ["The first player has 10 cards, the others 9. A meld is 3–4 cards of the same rank, or 3 or more consecutive cards of the same suit (Ace is lowest).","先手 10 张，其他人 9 张。一组牌是 3–4 张同点数，或 3 张以上同花色连号（A 最小）。","先手は10枚、他は9枚。組は同じ数字3〜4枚、または同じスートの連番3枚以上（Aが最小）。"],
  "Tới lượt: ăn cây người trước vừa đánh (nếu ghép được phỏm) hoặc bốc nọc, rồi đánh một lá.": ["On your turn: take the card the previous player just discarded (if it makes a meld) or draw from the stock, then discard one card.","轮到你：吃上家刚打出的牌（如果能凑成一组），或从牌堆摸一张，然后打出一张牌。","自分の番：前の人が捨てたカードを取る（組になるなら）か山札から引き、その後1枚捨てます。"],
  "Cây đã ăn phải ở trong phỏm, không được đánh đi.": ["A card you took must stay in a meld and can't be discarded.","吃来的牌必须留在牌组里，不能再打出去。","取ったカードは組に入れなければならず、捨てられません。"],
  "Mỗi người đánh đủ 4 lá thì hạ bài. Điểm rác: A = 1, J = 11, Q = 12, K = 13. Ít nhất thắng, bằng nhau thì người đi trước thắng.": ["When everyone has discarded 4 cards, show your hands. Leftover points: Ace = 1, J = 11, Q = 12, K = 13. Lowest wins; ties go to whoever played first.","每人打满 4 张牌后摊牌。剩牌点数：A = 1，J = 11，Q = 12，K = 13。点数最少者获胜，相同则先手赢。","全員が4枚捨てたら手札を公開。残りの点：A=1、J=11、Q=12、K=13。最も少ない人の勝ち、同点なら先手が勝ち。"],
  "Thua mất 1 điểm, móm (không có phỏm) mất 2. Ù (còn tối đa 1 lá rác) thắng ngay, mỗi người mất 2.": ["Losing costs 1 point; having no melds at all costs 2. A win by going out (at most 1 leftover card) is immediate, and every other player loses 2.","输了扣 1 分，一组都没有扣 2 分。胡牌（最多剩 1 张废牌）立即获胜，其他每人扣 2 分。","負けは1点減、組が1つもなければ2点減。上がり（残り札が最大1枚）は即勝ちで、他の全員が2点減。"],
  "Chưa tính gửi bài, ăn chốt và đền.": ["Adding to melds, taking the last card and paying for others are not scored yet.","还没有计算送牌、吃最后一张和包赔。","札の付け足し、最後の1枚取り、肩代わりはまだ計算しません。"],
  "Ù": ["Out","胡牌","上がり"],
  "{0} rác": ["{0} leftover","{0} 废牌","残り{0}"],
  "Móm": ["No melds","没有牌组","組なし"],
  "Đã ăn": ["Taken","已吃","取った"],
  "Bốc": ["Draw","摸牌","引く"],
  "Ăn": ["Take","吃牌","取る"],
  "Hạ bài": ["Show hand","摊牌","手札を公開"],
  "Phỏm": ["Meld","牌组","組"],
} satisfies Cat;
