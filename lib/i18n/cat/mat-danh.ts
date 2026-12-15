// Bản dịch chữ của game "mat-danh" (en, zh, ja). Khoá là câu tiếng Việt gốc.
import type { Cat } from '.';

export default {
  "Chia hai đội Đỏ và Xanh, mỗi đội một đội trưởng. Đội đi trước có 9 từ, đội kia 8.": ["Split into Red and Blue teams, each with a spymaster. The team going first has 9 words, the other 8.","分成红队和蓝队，每队一名队长。先手队有 9 个词，另一队 8 个。","赤と青の2チームに分かれ、各チームにスパイマスターを1人置きます。先攻チームは9語、もう一方は8語。"],
  "Chỉ hai đội trưởng được xem sơ đồ màu: giữ nút \"Xem sơ đồ\" và che máy.": ["Only the two spymasters may see the colour map: hold the \"See map\" button and shield the device.","只有两位队长能看颜色图：按住“查看图”并挡住设备。","色の配置図を見られるのは2人のスパイマスターだけ。「配置図を見る」を押し続け、端末を隠してください。"],
  "Đội trưởng gợi ý một từ và một số: số từ trên bàn liên quan đến gợi ý.": ["The spymaster gives a one-word clue and a number: that many words on the table relate to the clue.","队长给一个词的提示和一个数字：桌上有这么多个词与提示相关。","スパイマスターは一言のヒントと数字を出します：その数だけ、テーブルの言葉がヒントに関係しています。"],
  "Đội mình chạm từ để đoán, tối đa số đó cộng 1. Trúng màu mình thì đoán tiếp, sai thì mất lượt.": ["Your team taps words to guess, up to that number plus 1. A hit on your colour lets you keep guessing; a miss ends your turn.","你的队点词来猜，最多猜数字加 1 次。猜中自己颜色可继续猜，猜错就结束回合。","チームは言葉をタップして当てます（最大でその数+1回）。自分の色なら続けられ、外れたら交代。"],
  "Chạm trúng sát thủ là thua ngay. Lật hết từ của đội mình thì thắng.": ["Tapping the assassin loses instantly. Flip all your team's words to win.","点到刺客立刻输。翻完自己队的所有词就赢。","暗殺者をタップすると即負け。自分のチームの言葉をすべて開ければ勝ち。"],
  "{0} · Đỏ còn {1} · Xanh còn {2}": ["{0} · Red has {1} left · Blue has {2} left","{0} · 红队还剩 {1} · 蓝队还剩 {2}","{0} · 赤あと{1} · 青あと{2}"],
  "Đội {0} thắng!": ["Team {0} wins!","{0}队赢了！","{0}チームの勝ち！"],
  "Lượt đội {0}": ["Team {0}'s turn","{0}队的回合","{0}チームの番"],
  "“{0}” · {1} — còn đoán {2}": ["“{0}” · {1} — {2} guesses left","“{0}” · {1} —— 还能猜 {2} 次","「{0}」 · {1} — あと{2}回当てられます"],
  "Máy (đội {0}) đang gợi ý…": ["The bot (team {0}) is thinking of a clue…","电脑（{0}队）正在想提示…","CPU（{0}チーム）がヒントを考え中…"],
  "Chờ đội trưởng {0} gợi ý…": ["Waiting for spymaster {0} to give a clue…","等队长{0}给提示…","スパイマスター{0}のヒントを待っています…"],
  "Đội trưởng {0} gợi ý": ["Spymaster {0} gives a clue","队长{0}给提示","スパイマスター{0}がヒントを出す"],
  "Gợi ý": ["Clue","提示","ヒント"],
  "Số từ": ["Number of words","词数","言葉の数"],
  "Báo": ["Submit","提交","出す"],
  "Giữ để xem sơ đồ (đội trưởng)": ["Hold to see the map (spymaster)","按住查看图（队长）","押している間だけ配置図が見える（スパイマスター）"],
  "Đội trưởng {0}": ["Spymaster {0}","队长{0}","スパイマスター{0}"],
  "Máy của đội trưởng {0}. Đừng cho người khác xem.": ["Spymaster {0}'s device. Don't let others look.","队长{0}的设备。别让其他人看。","スパイマスター{0}の端末です。他の人に見せないでください。"],
  "đội trưởng xem sơ đồ trên máy riêng": ["spymasters view the map on their own devices","队长在各自的设备上看图","スパイマスターは自分の端末で配置図を見ます"],
  "Mật danh": ["Codenames","行动代号","コードネーム"],
} satisfies Cat;
