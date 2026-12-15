// Bản dịch chữ của game "o-an-quan" (en, zh, ja). Khoá là câu tiếng Việt gốc.
import type { Cat } from '.';

export default {
  "Mỗi người 5 ô dân, mỗi ô 5 quân. Hai đầu là ô quan, mỗi quan đáng 10 điểm.": ["Each player has 5 peasant squares with 5 stones each. The two ends are mandarin squares worth 10 points each.","每人 5 个民格，每格 5 颗子。两端是官格，每个值 10 分。","各自5つの民のマスに石が5個ずつ。両端は官のマスで、1つ10点。"],
  "Tới lượt, chạm một ô dân của mình rồi chọn chiều để rải, mỗi ô một quân.": ["On your turn tap one of your peasant squares, then choose a direction and sow one stone per square.","轮到你，点自己的一个民格，选方向，每格撒一颗子。","自分の番に、自分の民のマスをタップし、方向を選んで1マスに1個ずつ石を撒きます。"],
  "Rải hết: ô kế còn quân thì bốc rải tiếp (trừ ô quan). Ô kế trống, ô sau nó có quân thì ăn, được ăn liên tiếp.": ["After sowing: if the next square has stones, pick them up and keep sowing (except mandarin squares). If the next square is empty and the one after has stones, capture them; you may capture again in a row.","撒完后：下一格有子就抓起来继续撒（官格除外）。下一格空、再下一格有子，就吃掉，可连续吃。","撒き終わったら：次のマスに石があれば取って撒き続けます（官のマスは除く）。次が空でその先に石があれば取れて、連続で取れます。"],
  "Quan non (ô quan dưới 5 dân) chưa được ăn.": ["An unripe mandarin (fewer than 5 peasants in it) can't be captured yet.","嫩官（官格里不足 5 颗民子）还不能吃。","未熟な官（官のマスの石が5個未満）はまだ取れません。"],
  "Hết dân bên mình thì lấy 5 quân đã ăn rải lại. Hết cả hai quan thì ai thu quân bên nấy, nhiều điểm thắng.": ["When your side has no stones, put back 5 captured stones to sow again. When both mandarins are gone, each side collects its own stones; the most points wins.","你这边没子了，就从吃到的子里拿 5 颗撒回去。两个官都被吃光后，各人收回自己这边的子，分数多者赢。","自分の側に石がなくなったら、取った石から5個を撒き直します。官が2つとも取られたら各自が自分側の石を回収し、点が多い人の勝ち。"],
  "Giằng co quá 200 lượt thì thu quân tính điểm luôn.": ["If it drags on for more than 200 turns, collect stones and score immediately.","拉锯超过 200 回合就直接收子计分。","200ターンを超えてもつれたら、石を回収してすぐ得点を数えます。"],
  "Chạm một ô của bạn": ["Tap one of your squares","点你的一个格子","自分のマスをタップ"],
  "← Rải trái": ["← Sow left","← 向左撒","← 左に撒く"],
  "Rải phải →": ["Sow right →","向右撒 →","右に撒く →"],
  "Bàn ô ăn quan": ["Ô Ăn Quan board","吃官棋棋盘","オー・アン・クアンの盤"],
  "Ô ăn quan": ["Ô Ăn Quan","吃官棋","オー・アン・クアン"],
} satisfies Cat;
