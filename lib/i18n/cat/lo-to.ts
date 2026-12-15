// Bản dịch chữ của game "lo-to" (en, zh, ja). Khoá là câu tiếng Việt gốc.
import type { Cat } from '.';

export default {
  "Mỗi người một tờ dò: 3 hàng, mỗi hàng 5 số. Máy xổ số từ 1 đến 90.": ["Each player has a card: 3 rows of 5 numbers each. The machine draws numbers from 1 to 90.","每人一张卡：3 行，每行 5 个数字。机器从 1 到 90 里抽号。","各自1枚のカード：3行で、各行5つの数字。機械が1〜90の数字を引きます。"],
  "Số vừa xổ có trên tờ thì tự chạm để đánh dấu. Quên thì chạm sau cũng được.": ["If the number just drawn is on your card, tap it to mark it. Forgot? Tap it later, that's fine.","刚抽出的号码在你的卡上，就点一下标记。忘了也行，之后再点。","出た数字が自分のカードにあればタップして印をつけます。忘れても後でタップすればOK。"],
  "Đủ 5 số một hàng thì bấm KINH. Hô nhầm bị ghi một lỗi.": ["Once 5 numbers in a row are marked, press KINH. Calling it wrongly earns a fault.","一行 5 个号码都标好后按“KINH”。喊错记一次失误。","1行の5つがそろったら「KINH」を押します。間違えて宣言すると反則1回。"],
  "Bật \"Xổ tự động\" để máy xổ đều, khỏi bấm.": ["Turn on \"Auto draw\" to let the machine draw steadily without pressing.","打开“自动抽号”，机器会自己匀速抽，不用按。","「自動で引く」をオンにすると、押さなくても機械が一定の間隔で引きます。"],
  " · {0} lỗi": [" · {0} faults"," · {0} 次失误"," · 反則{0}回"],
  "Ván nữa": ["Another game","再来一局","もう1回"],
  "Xổ số": ["Draw a number","抽号","数字を引く"],
  "Dừng": ["Stop","停止","止める"],
  "Xổ tự động": ["Auto draw","自动抽号","自動で引く"],
  "Lô tô": ["Lô Tô","越南宾果","ロト"],
} satisfies Cat;
