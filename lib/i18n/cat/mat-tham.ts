// Bản dịch chữ của game "mat-tham" (en, zh, ja). Khoá là câu tiếng Việt gốc.
import type { Cat } from '.';

export default {
  "24 thẻ: số 0–11, hai màu đen trắng. Mỗi người giữ một hàng thẻ kín xếp tăng dần từ trái sang, cùng số thì đen trước.": ["24 tiles: numbers 0–11 in black and white. Each player keeps a hidden row of tiles in ascending order from left to right; for equal numbers black goes first.","24 块牌：数字 0–11，黑白两色。每人保管一排盖着的牌，从左到右递增，同数字则黑在前。","タイル24枚：0〜11の数字が白と黒。各自、伏せたタイルを左から小さい順に並べます。同じ数字なら黒が先。"],
  "Đầu lượt rút một thẻ, rồi chỉ một thẻ kín của người khác và đoán số. Màu thì ai cũng thấy.": ["At the start of your turn draw a tile, then point at one hidden tile of another player and guess its number. Colours are visible to all.","回合开始先摸一块牌，然后指向另一位玩家的一块盖着的牌，猜它的数字。颜色大家都看得到。","ターンの最初にタイルを1枚引き、他の人の伏せたタイルを1枚指して数字を当てます。色は全員に見えています。"],
  "Đoán trúng: thẻ đó bị lật, được đoán tiếp hoặc thôi (thẻ vừa rút cắm vào hàng, vẫn kín).": ["Correct guess: that tile is revealed, and you may guess again or stop (the tile you drew joins your row, still hidden).","猜对：那块牌被翻开，你可以继续猜或停下（刚摸的牌放进你的牌列，仍然盖着）。","正解：そのタイルは表になり、続けて当てても止めてもよい（引いたタイルは列に入れ、伏せたまま）。"],
  "Đoán trật: thẻ vừa rút cắm vào hàng và bị lật. Ai bị lật hết thì thua.": ["Wrong guess: the tile you just drew joins your row and is revealed. A player with all tiles revealed loses.","猜错：刚摸的牌放进你的牌列并被翻开。牌全被翻开的人输。","外れ：引いたタイルが列に入り、表にされます。タイルがすべて表になった人の負け。"],
  "Xem hàng của tôi": ["See my row","看我的牌列","自分の列を見る"],
  "Vừa rút: {0}": ["Just drawn: {0}","刚摸到：{0}","引いたタイル：{0}"],
  "Chạm một thẻ kín của người khác để đoán · nọc {0}": ["Tap another player's hidden tile to guess · stock {0}","点其他人的盖着的牌来猜 · 牌堆 {0}","他の人の伏せたタイルをタップして当てる · 山札{0}"],
  "Thôi, hết lượt": ["Stop, end turn","停手，结束回合","やめて、ターン終了"],
  "Mật thám": ["Code Detective","密码侦探","暗号探偵"],
  "{0} đoán thẻ {1} của {2} là {3}": ["{0} guesses {2}'s tile {1} is {3}","{0}猜{2}的第 {1} 块牌是 {3}","{0}は{2}の{1}番目のタイルを{3}と予想"],
  "{0}: trúng!": ["{0}: correct!","{0}：猜对了！","{0}：正解！"],
  "{0}: trật": ["{0}: wrong","{0}：猜错了","{0}：外れ"],
} satisfies Cat;
