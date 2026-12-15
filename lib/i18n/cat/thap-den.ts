// Bản dịch chữ của game "thap-den" (en, zh, ja). Khoá là câu tiếng Việt gốc.
import type { Cat } from '.';

export default {
  "7 đêm, đêm thứ n mỗi người n lá. Lật một lá làm đèn chủ: màu đó ăn mọi màu khác.": ["7 nights; on night n each player gets n cards. Flip one card as the trump lamp: that colour beats every other colour.","7 个夜晚，第 n 夜每人 n 张牌。翻一张牌作主灯：这个颜色压过其他所有颜色。","7つの夜があり、n夜目は1人n枚。1枚をめくって切り札のランプにします：その色は他のどの色にも勝ちます。"],
  "Trước khi đánh, lần lượt đoán mình sẽ ăn mấy nước. Người đoán cuối không được làm tổng bằng đúng số nước.": ["Before playing, take turns predicting how many tricks you'll win. The last predictor may not make the total equal the number of tricks.","出牌前，依次预测自己能赢几墩。最后一位预测者不能让总数恰好等于墩数。","出す前に順番に、自分が取るトリック数を予想します。最後の人は、合計がトリック数とぴったり同じになる予想はできません。"],
  "Phải theo màu lá dẫn nếu còn. Lá đèn chủ lớn nhất ăn, không có thì lá lớn nhất màu dẫn ăn. 13 lớn nhất.": ["You must follow the led colour if you can. The highest trump wins; with no trump, the highest card of the led colour wins. 13 is highest.","有该花色必须跟牌。最大的主灯牌赢；没有主灯牌，则领出颜色中最大的牌赢。13 最大。","出されたスートがあれば従います。最も大きい切り札が勝ち、切り札がなければ出されたスートの最大のカードが勝ち。13が最大。"],
  "Đoán đúng: đèn sáng, được 10 điểm cộng 2 mỗi nước. Trật: trừ 2 điểm mỗi nước lệch.": ["Correct prediction: your lamp lights, scoring 10 plus 2 per trick. Wrong: lose 2 points per trick off.","预测正确：灯亮，得 10 分加每墩 2 分。错了：每差一墩扣 2 分。","予想が当たれば：ランプが灯り、10点＋1トリックにつき2点。外れたら：ずれたトリック1つにつき2点減。"],
  "Đoán {0} · đã ăn {1}{2}": ["Predicted {0} · won {1}{2}","预测 {0} · 已赢 {1}{2}","予想{0} · 取った{1}{2}"],
  "Ăn {0}": ["Take {0}","赢 {0} 墩","{0}取る"],
  "Đêm {0}/{1} · đèn chủ ": ["Night {0}/{1} · trump lamp ","第 {0}/{1} 夜 · 主灯 ","{0}/{1}夜目 · 切り札のランプ "],
  "Nước vừa rồi": ["Last trick","上一墩","直前のトリック"],
  "Thắp đèn": ["Light the Lanterns","点灯","灯りをともす"],
  "Lục": ["Green","绿","緑"],
} satisfies Cat;
