// Bản dịch chữ của game "tranh-mong" (en, zh, ja). Khoá là câu tiếng Việt gốc.
import type { Cat } from '.';

export default {
  "Tranh số {0}": ["Picture {0}","画片 {0}","絵札{0}"],
  "Mỗi người 6 lá tranh. Người kể chọn một lá và đặt cho nó một câu, một từ hay một tiếng hát, đừng quá dễ cũng đừng quá khó.": ["Everyone gets 6 picture cards. The storyteller picks one and gives it a phrase, a word or a sound: not too easy, not too hard.","每人 6 张画片。说书人选一张，给它配一句话、一个词或一声哼唱，别太容易也别太难。","全員に絵札が6枚。語り手は1枚選び、一言・一語・鼻歌をそえます。簡単すぎず難しすぎず。"],
  "Người khác chọn lá hợp câu đó nhất để đánh lạc hướng (3 người thì mỗi người góp 2 lá).": ["The others pick the card that best fits that phrase, to mislead (with 3 players, each contributes 2 cards).","其他人选最符合那句话的牌来迷惑大家（3 人时每人出 2 张）。","他の人は、その言葉に一番合うカードを選んで惑わせます（3人なら各自2枚）。"],
  "Tranh được xáo và lật ra, mọi người đoán lá của người kể, không được chọn lá của mình.": ["The pictures are shuffled and laid out; everyone guesses the storyteller's card, but may not pick their own.","画片洗混后翻开，大家猜说书人的牌，不能选自己的牌。","絵札をシャッフルして並べ、全員が語り手のカードを当てます。自分のカードは選べません。"],
  "Có người đúng người sai: người kể và người đúng được 3. Ai cũng đúng hoặc ai cũng sai: người kể 0, người khác 2.": ["If some guess right and some wrong: the storyteller and those who guessed right get 3. If all guess right or all wrong: storyteller 0, others 2.","有人猜对有人猜错：说书人和猜对的人得 3 分。全对或全错：说书人 0 分，其他人 2 分。","正解した人と外れた人がいれば：語り手と正解者が3点。全員正解か全員外れなら：語り手0点、他の人は2点。"],
  "Lá của bạn lừa được ai thì thêm 1 điểm mỗi phiếu (tối đa 3). Đủ 30 điểm thì thắng.": ["Each vote your card fools earns you 1 extra point (up to 3). First to 30 points wins.","你的牌每骗到一票加 1 分（最多 3 分）。先到 30 分获胜。","自分のカードに投票が入るたびに+1点（最大3点）。先に30点に達した人の勝ち。"],
  " · phiếu: {0}": [" · votes: {0}"," · 票数：{0}"," · 得票：{0}"],
  "Vòng sau": ["Next round","下一轮","次のラウンド"],
  "Đang chờ {0}…": ["Waiting for {0}…","等待{0}…","{0}を待っています…"],
  "{0} (máy) đang chơi…": ["{0} (bot) is playing…","{0}（电脑）正在出牌…","{0}（CPU）がプレイ中…"],
  "Bạn là người kể": ["You are the storyteller","你是说书人","あなたが語り手です"],
  "Câu của bạn": ["Your phrase","你的话","あなたの言葉"],
  "Câu gợi ý": ["Hint phrase","提示语","ヒントの言葉"],
  "Kể": ["Tell","说出","語る"],
  "Góp tranh này": ["Add this picture","出这张画片","この絵札を出す"],
  "Chọn tranh này": ["Pick this picture","选这张画片","この絵札を選ぶ"],
  "Tranh mộng": ["Dream Pictures","梦境画片","夢の絵札"],
} satisfies Cat;
