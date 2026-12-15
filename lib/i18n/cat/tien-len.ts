// Bản dịch chữ của game "tien-len" (en, zh, ja). Khoá là câu tiếng Việt gốc.
import type { Cat } from '.';

export default {
  "Tiến lên miền Nam, mỗi người 13 lá. Người giữ lá nhỏ nhất đi trước và phải đánh kèm lá đó.": ["Southern-style Tiến Lên, 13 cards each. Whoever holds the lowest card goes first and must play it as part of their move.","南方玩法的前进牌，每人 13 张。持有最小牌的人先出，并且必须带着那张牌出。","南部式ティエンレン、各13枚。一番小さいカードを持つ人が先手で、そのカードを含めて出します。"],
  "Chạm bài úp để cầm lên, chạm lá để chọn, vuốt về giữa bàn (hoặc bấm Đánh) để ra bài.": ["Tap a face-down hand to pick it up, tap cards to select, swipe to the middle of the table (or press Play) to play.","点盖着的牌拿起来，点牌选中，向桌子中间一划（或按“出牌”）打出。","伏せた手札をタップして持ち上げ、カードをタップして選び、テーブルの真ん中へスワイプ（または「出す」）で出します。"],
  "Thứ tự: 3 nhỏ nhất, 2 (heo) lớn nhất; chất ♠ < ♣ < ♦ < ♥.": ["Order: 3 is lowest, 2 (the pig) is highest; suits ♠ < ♣ < ♦ < ♥.","大小：3 最小，2（猪）最大；花色 ♠ < ♣ < ♦ < ♥。","順序：3が最小、2（豚）が最大。スートは♠＜♣＜♦＜♥。"],
  "Bộ: rác, đôi, ba, tứ quý, sảnh từ 3 lá, đôi thông từ 3 đôi. Sảnh và đôi thông không chứa 2.": ["Sets: single, pair, triple, four of a kind, run of 3 or more, and 3+ consecutive pairs. Runs and consecutive pairs may not include a 2.","牌型：单张、对子、三条、四条、3 张以上顺子、3 对以上连对。顺子和连对不能包含 2。","出し方：1枚、ペア、3枚組、4枚組、3枚以上の階段、3組以上の連続ペア。階段と連続ペアには2を含められません。"],
  "3 đôi thông chặt 1 heo; tứ quý chặt 1 heo, đôi heo, 3 đôi thông; 4 đôi thông chặt cả tứ quý.": ["3 consecutive pairs beat a single 2; four of a kind beats a 2, a pair of 2s and 3 consecutive pairs; 4 consecutive pairs beat four of a kind.","3 连对压 1 张 2；四条压 1 张 2、一对 2 和 3 连对；4 连对压四条。","3連続ペアは2を1枚切れる。4枚組は2・2のペア・3連続ペアを切れる。4連続ペアは4枚組を切れる。"],
  "Bỏ lượt thì nghỉ tới hết vòng. Chưa tính tới trắng và thối heo.": ["Pass and you sit out until the round ends. Naturals and paying for pigs aren't scored yet.","过牌就要等到这一轮结束。还没有计算天胡和罚猪。","パスしたらラウンドが終わるまで休み。ナチュラルと豚の精算はまだ計算しません。"],
  "Nhất": ["First","第一名","1位"],
  "Hạng {0}": ["Rank {0}","第 {0} 名","{0}位"],
  " · bỏ": [" · passed"," · 已过牌"," · パス"],
  "Bỏ lượt": ["Pass","过牌","パス"],
  "{0} vừa đánh": ["{0} just played","{0}刚出牌","{0}が出したところ"],
  "{0} mở vòng": ["{0} starts the round","{0}领出新一轮","{0}がラウンドを始める"],
  "Tiến lên": ["Tiến Lên","前进牌","ティエンレン"],
} satisfies Cat;
