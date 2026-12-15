// Bản dịch chữ của game "cat-te" (en, zh, ja). Khoá là câu tiếng Việt gốc.
import type { Cat } from '.';

export default {
  "Mỗi người 6 lá, đánh 6 vòng. Người mở vòng đánh ngửa một lá.": ["Everyone gets 6 cards and plays 6 rounds. The player who leads a round plays one card face up.","每人 6 张牌，打 6 轮。领出者打出一张明牌。","全員6枚で6ラウンド。ラウンドの先頭の人が1枚を表向きで出します。"],
  "Người sau đè bằng lá cùng chất lớn hơn (A lớn nhất, 2 nhỏ nhất), không đè được hoặc không muốn thì úp bỏ một lá.": ["Others beat it with a higher card of the same suit (Ace highest, 2 lowest); if they can't or don't want to, they discard one card face down.","其他人用同花色更大的牌压过（A 最大，2 最小）；压不过或不想压就盖一张牌弃掉。","他の人は同じスートのより大きいカードで上回ります（Aが最大、2が最小）。出せない、または出したくなければ、1枚を伏せて捨てます。"],
  "Ai lớn nhất ăn vòng và mở vòng sau. Ăn được một trong 4 vòng đầu là có tùng.": ["The highest card takes the round and leads the next one. Winning any of the first 4 rounds earns you the \"tùng\".","最大的牌赢下这一轮并领出下一轮。前 4 轮赢任意一轮就有“松”。","最も大きいカードがラウンドを取り、次の先頭になります。最初の4ラウンドのどれかを取れば「トゥン」を得ます。"],
  "Hết vòng 4 ai chưa có tùng thì chết tùng, nghỉ. Ăn vòng 6 là thắng ván.": ["After round 4, anyone without a \"tùng\" is out of the game. Winning round 6 wins the game.","第 4 轮结束后没有“松”的人被淘汰。赢下第 6 轮就赢得本局。","4ラウンド終了後、「トゥン」がない人は脱落。6ラウンド目を取った人がゲームの勝者。"],
  "Người thua mất 1 điểm, chết tùng mất 2, người thắng ăn hết. Chưa tính tới trắng.": ["The loser loses 1 point, a player knocked out loses 2, and the winner takes it all. Naturals aren't scored yet.","输家扣 1 分，被淘汰的扣 2 分，赢家全拿。还没有计算天胡。","負けは1点減、脱落は2点減、勝者が全部取ります。ナチュラルはまだ計算しません。"],
  "{0}{1} · {2} điểm{3}{4}": ["{0}{1} · {2} points{3}{4}","{0}{1} · {2} 分{3}{4}","{0}{1} · {2}点{3}{4}"],
  " · chết tùng": [" · knocked out"," · 被淘汰"," · 脱落"],
  " · có tùng": [" · has the tùng"," · 有“松”"," · トゥンあり"],
  "Úp bỏ": ["Discard face down","盖牌弃掉","伏せて捨てる"],
  "Cất bài": ["Put cards away","收牌","カードをしまう"],
  "Vòng {0}/6{1}": ["Round {0}/6{1}","第 {0}/6 轮{1}","ラウンド{0}/6{1}"],
  " · bài vòng trước": [" · cards from the last round"," · 上一轮的牌"," · 前のラウンドのカード"],
  "Cát tê": ["Cát Tê (Six Cards)","六张牌","カッテー"],
} satisfies Cat;
