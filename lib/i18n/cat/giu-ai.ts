// Bản dịch chữ của game "giu-ai" (en, zh, ja). Khoá là câu tiếng Việt gốc.
import type { Cat } from '.';

export default {
  "Hai người giành 7 cửa ải. Mỗi lượt đặt 1 lá vào phía mình ở một ải (tối đa 3 lá), rồi rút 1 lá.": ["Two players fight over 7 passes. Each turn, place 1 card on your side of one pass (at most 3 cards), then draw 1 card.","两人争夺 7 个关隘。每回合在一个关隘你这一侧放 1 张牌（最多 3 张），然后抽 1 张牌。","2人で7つの関所を争います。毎ターン、1つの関所の自分側にカードを1枚置き（最大3枚）、1枚引きます。"],
  "Thế trận từ mạnh tới yếu: cùng màu liên tiếp; ba lá cùng số; cùng màu; ba số liên tiếp; còn lại. Cùng thế thì so tổng.": ["Formations from strongest to weakest: consecutive cards of the same colour; three of a kind; same colour; three consecutive numbers; everything else. Equal formations compare the total.","阵型从强到弱：同色连号；三张同点；同色；三连号；其他。阵型相同则比总和。","陣形の強さ：同じ色の連番／同じ数字3枚／同じ色／連番／それ以外。同じ陣形なら合計を比べます。"],
  "Khi cả hai bên đủ 3 lá, bên mạnh hơn giữ ải; bằng nhau thì bên bày xong trước giữ.": ["When both sides have 3 cards, the stronger one holds the pass; if equal, whoever finished placing first holds it.","双方都放满 3 张后，强的一方守住关隘；相同则先放完的一方守住。","両側が3枚そろったら、強い方が関所を守ります。同じなら先に置き終えた方が守ります。"],
  "Giữ được 3 ải liền nhau hoặc 4 ải bất kỳ là thắng.": ["Hold 3 passes in a row or any 4 passes to win.","守住连续 3 个关隘或任意 4 个关隘就赢。","連続する3つ、または好きな4つの関所を守れば勝ち。"],
  "{0}{1} · {2} ải{3}": ["{0}{1} · {2} passes{3}","{0}{1} · {2} 个关隘{3}","{0}{1} · {2}関所{3}"],
  "Chọn một lá": ["Pick a card","选一张牌","カードを選ぶ"],
  "Chạm một cửa ải": ["Tap a pass","点一个关隘","関所をタップ"],
  "Nọc còn {0}": ["{0} in the stock","牌堆还剩 {0}","山札は残り{0}"],
  "Giữ ải": ["Hold the Pass","守关","関所守り"],
} satisfies Cat;
