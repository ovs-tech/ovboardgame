// Bản dịch chữ của game "lat-gach" (en, zh, ja). Khoá là câu tiếng Việt gốc.
import type { Cat } from '.';

export default {
  "Tới lượt, lấy hết gạch một màu ở một đĩa (phần còn lại dồn ra giữa) hoặc ở giữa bàn.": ["On your turn, take all the tiles of one colour from one plate (the rest slide to the middle) or from the middle of the table.","轮到你，从一个盘子里拿走某种颜色的全部瓷砖（其余的推到桌子中间），或从桌子中间拿。","自分の番に、1枚の皿から1色のタイルをすべて取る（残りは真ん中に寄せる）か、テーブルの真ん中から取ります。"],
  "Đặt vào một hàng chờ cùng màu; hàng thứ n chứa n viên. Thừa thì rơi xuống sàn, bị trừ điểm.": ["Place them in a waiting row of the same colour; row n holds n tiles. Extras fall to the floor and cost you points.","放进同色的等候行；第 n 行放 n 块。多出来的掉到地上，要扣分。","同じ色の待機列に置きます。n番目の列にはn枚。あふれた分は床に落ちて減点。"],
  "Ai lấy ở giữa đầu tiên được đi trước vòng sau nhưng viên đánh dấu nằm trên sàn.": ["The first to take from the middle goes first next round, but the marker tile lands on their floor.","第一个从中间拿的人下一轮先手，但先手标记要放在他的地上。","最初に真ん中から取った人は次のラウンドの先手ですが、先手マーカーは床に置かれます。"],
  "Hết gạch: hàng chờ đầy chuyển một viên lên tường, được điểm theo số viên liền kề ngang dọc.": ["When the tiles run out: each full waiting row moves one tile to the wall, scoring by adjacent tiles in its row and column.","瓷砖拿完后：每个满了的等候行把一块移到墙上，按横竖相邻的瓷砖数得分。","タイルがなくなると：いっぱいの待機列は1枚を壁に移し、縦横につながる枚数で得点。"],
  "Hết ván khi có người đủ một hàng ngang. Thưởng: hàng +2, cột +7, đủ 5 viên một màu +10.": ["The game ends when someone completes a horizontal row. Bonuses: row +2, column +7, all 5 of one colour +10.","有人铺满一整行时游戏结束。奖励：行 +2，列 +7，同色 5 块 +10。","誰かが横1列を完成するとゲーム終了。ボーナス：横列+2、縦列+7、同じ色5枚+10。"],
  "Gạch màu {0}": ["{0} tile","{0}色瓷砖","{0}のタイル"],
  "Sàn: ": ["Floor: ","地面：","床："],
  "Bỏ xuống sàn": ["Drop to the floor","丢到地上","床に落とす"],
  "Vòng {0}{1}": ["Round {0}{1}","第 {0} 轮{1}","ラウンド{0}{1}"],
  " · chạm một hàng chờ của bạn": [" · tap one of your waiting rows"," · 点你的一个等候行"," · 自分の待機列をタップ"],
  "Lát gạch": ["Tile Laying","铺砖","タイル敷き"],
} satisfies Cat;
