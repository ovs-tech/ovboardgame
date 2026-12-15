// Bản dịch chữ của game "ghep-dat" (en, zh, ja). Khoá là câu tiếng Việt gốc.
import type { Cat } from '.';

export default {
  "Tới lượt, đặt mảnh đang lật vào ô sáng sao cho thành khớp thành, đường khớp đường, ruộng khớp ruộng. Bấm Xoay để đổi hướng.": ["On your turn, place the flipped tile on a lit space so that city matches city, road matches road and field matches field. Press Rotate to change direction.","轮到你，把翻出的板块放到亮起的格子上，使城对城、路对路、田对田。按“旋转”换方向。","自分の番に、めくったタイルを光っているマスに置きます。城は城、道は道、野原は野原につなげます。「回転」で向きを変えます。"],
  "Sau đó có thể cắm một người lên thành, đường, tu viện hoặc ruộng của mảnh đó, nếu vùng ấy chưa có ai.": ["Then you may place a follower on a city, road, monastery or field of that tile, if nobody is already there.","然后可以在该板块的城、路、修道院或田上放一个随从，前提是那里还没有人。","その後、そのタイルの城・道・修道院・野原に、まだ誰もいなければ手下を1人置けます。"],
  "Thành xong: 2 điểm mỗi mảnh và mỗi cờ. Đường xong: 1 điểm mỗi mảnh. Tu viện đủ 8 mảnh quanh: 9 điểm. Người được trả về.": ["Completed city: 2 points per tile and per pennant. Completed road: 1 point per tile. Monastery with all 8 tiles around: 9 points. The follower returns.","完成的城：每块板块和每面旗 2 分。完成的路：每块板块 1 分。修道院周围 8 块齐全：9 分。随从回到手上。","完成した城：タイルと旗1つにつき2点。完成した道：タイル1枚につき1点。修道院は周囲8枚そろうと9点。手下は戻ります。"],
  "Người cắm ruộng ở lại tới cuối ván: 3 điểm cho mỗi thành đã xong nằm kề.": ["A follower on a field stays until the end of the game: 3 points for each completed city next to it.","放在田上的随从留到游戏结束：每个相邻的完成城 3 分。","野原に置いた手下はゲーム終了まで残り、隣接する完成した城1つにつき3点。"],
  "Hết mảnh: vùng dở dang tính 1 điểm mỗi mảnh. Nhiều người cùng vùng thì ai đông hơn lấy điểm, bằng nhau cùng lấy.": ["When the tiles run out, unfinished areas score 1 point per tile. If several players share an area, the one with more followers scores; ties all score.","板块用完后，未完成的区域每块 1 分。多人共享一个区域时，随从多的人得分，相同则都得分。","タイルがなくなったら、未完成の区域はタイル1枚につき1点。複数人が同じ区域にいれば手下の多い人が得点、同数なら全員が得点。"],
  "Ruộng": ["Field","田地","野原"],
  "Tu viện": ["Monastery","修道院","修道院"],
  "{0}{1} · {2} điểm · {3}♟{4}": ["{0}{1} · {2} points · {3}♟{4}","{0}{1} · {2} 分 · {3}♟{4}","{0}{1} · {2}点 · {3}♟{4}"],
  "Đặt": ["Place","放置","置く"],
  "Còn {0} mảnh": ["{0} tiles left","还剩 {0} 块","残り{0}枚"],
  "Bản đồ": ["Map","地图","マップ"],
  "Ghép đất": ["Land Tiles","拼地","陣取りタイル"],
} satisfies Cat;
