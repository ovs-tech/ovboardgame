// Bản dịch chữ của game "tho-ngoc" (en, zh, ja). Khoá là câu tiếng Việt gốc.
import type { Cat } from '.';

export default {
  "Mỗi lượt chọn một việc: lấy 3 đá khác màu; lấy 2 đá cùng màu (khi còn từ 4); giữ 1 thẻ và được 1 đá vàng; hoặc mua 1 thẻ.": ["Each turn pick one action: take 3 gems of different colours; take 2 gems of the same colour (when 4 or more remain); reserve 1 card and get 1 gold gem; or buy 1 card.","每回合选一件事：拿 3 颗不同颜色的宝石；拿 2 颗同色宝石（剩 4 颗以上时）；预留 1 张卡并得 1 颗金宝石；或买 1 张卡。","毎ターン1つ選びます：違う色の宝石を3個取る／同じ色を2個取る（残り4個以上のとき）／カードを1枚確保して金を1個もらう／カードを1枚買う。"],
  "Thẻ đã mua giảm giá mãi 1 đá cùng màu. Đá vàng thay được mọi màu. Giữ tối đa 3 thẻ, 10 đá.": ["Cards you've bought permanently discount 1 gem of their colour. Gold gems stand in for any colour. Hold at most 3 reserved cards and 10 gems.","买下的卡永久减免 1 颗同色宝石。金宝石可代替任何颜色。最多预留 3 张卡、持有 10 颗宝石。","買ったカードはその色の宝石を永久に1個値引きします。金は好きな色の代わりになります。確保は最大3枚、宝石は最大10個。"],
  "Đủ số thẻ màu thì khách quý tự ghé, thêm 3 điểm.": ["Have enough cards of the right colours and a noble visits by himself, for 3 extra points.","卡的颜色数量够了，贵族会自己登门，加 3 分。","必要な色のカードがそろえば貴族が訪れ、3点追加。"],
  "Có người đạt 15 điểm thì chơi hết vòng, điểm cao nhất thắng; bằng điểm thì ai ít thẻ hơn.": ["When someone reaches 15 points, finish the round; highest score wins; on a tie, the player with fewer cards wins.","有人达到 15 分后打完这一轮，分数最高者获胜；同分则卡少的人赢。","誰かが15点に達したらそのラウンドを終え、最高得点の人の勝ち。同点ならカードが少ない人の勝ち。"],
  "Đá: {0}": ["Gems: {0}","宝石：{0}","宝石：{0}"],
  "Thẻ: {0}": ["Cards: {0}","卡：{0}","カード：{0}"],
  "Quá 10 đá, chạm để trả": ["Over 10 gems, tap to give back","超过 10 颗宝石，点一下归还","宝石が10個を超えています。タップして戻す"],
  "Lấy ": ["Take ","拿 ","取る "],
  "Giữ": ["Reserve","预留","確保"],
  "Lấy 3 đá khác màu, hoặc 2 đá cùng màu (khi còn từ 4).": ["Take 3 different gems, or 2 of one colour (when 4 or more are left).","拿 3 颗不同颜色的宝石，或 2 颗同色（该色至少剩 4 颗时）","違う色の宝石を3個、または同じ色を2個（4個以上残っているとき）"],
  "Hết cách, bỏ lượt": ["No move possible, skip turn","无法行动，跳过回合","動けないのでパス"],
  "Hạng {0}: {1}": ["Rank {0}: {1}","第 {0} 名：{1}","{0}位：{1}"],
  "Thợ ngọc": ["Gem Merchant","宝石商人","宝石商人"],
} satisfies Cat;
