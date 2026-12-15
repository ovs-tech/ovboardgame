// Bản dịch chữ của game "xi-lat" (en, zh, ja). Khoá là câu tiếng Việt gốc.
import type { Cat } from '.';

export default {
  "Bài của ai nằm trước mặt người đó: kéo lưng bài để nặn xem, buông tay là úp lại.": ["Each player's cards lie in front of them: pull the back of a card to squeeze it open; let go and it's face down again.","每人的牌放在自己面前：拉牌背搓开看，松手就盖回去。","各自のカードは自分の前に置きます。カードの裏を引いてめくり、手を離すと伏せ直されます。"],
  "Một nhà cái, đổi người sau mỗi ván. Không đặt tiền: thắng nhà cái +1 điểm, thua −1.": ["One dealer, changing after every game. No stakes: beat the dealer for +1 point, lose for −1.","一个庄家，每局换人。不下注：赢庄家 +1 分，输 −1。","親は1人で、ゲームごとに交代。賭けなし：親に勝てば+1点、負ければ−1点。"],
  "J, Q, K tính 10. Xì: 2 lá tính 10 hoặc 11; 3 lá tính 1, 10 hoặc 11; từ 4 lá tính 1.": ["J, Q, K count 10. Ace: with 2 cards it counts 10 or 11; with 3 cards 1, 10 or 11; from 4 cards it counts 1.","J、Q、K 算 10。A：2 张牌时算 10 或 11；3 张牌时算 1、10 或 11；4 张起算 1。","J・Q・Kは10。エース：2枚なら10か11、3枚なら1・10・11、4枚以上は1。"],
  "Con phải đủ 16 mới được dằn, cái đủ 15. Trên 21 là quắc.": ["A player needs at least 16 to stand, the dealer 15. Over 21 is a bust.","闲家要至少 16 点才能停牌，庄家 15 点。超过 21 点就爆了。","子は16以上、親は15以上でステイできます。21を超えたらバスト。"],
  "Thứ tự: xì bàng (2 xì) > xì dách (xì + 10) > ngũ linh (5 lá không quắc) > điểm thường.": ["Ranking: double ace (2 aces) > blackjack (ace + 10) > five-card charlie (5 cards without busting) > ordinary points.","大小：双A（2 张 A）> 黑杰克（A + 10）> 五小龙（5 张不爆）> 普通点数。","強さ：ダブルエース（エース2枚）＞ブラックジャック（エース＋10）＞5枚（バストせず5枚）＞通常の点数。"],
  "Cùng quắc thì hoà.": ["If both bust, it's a draw.","双方都爆算平局。","両方バストなら引き分け。"],
  "Quắc": ["Bust","爆牌","バスト"],
  "{0} điểm": ["{0} points","{0} 点","{0}点"],
  "Ngũ linh": ["Five-card charlie","五小龙","5枚チャーリー"],
  "Xì dách": ["Blackjack","黑杰克","ブラックジャック"],
  "Xì bàng": ["Double ace","双 A","ダブルエース"],
  "{0}{1}{2} · {3} điểm{4}": ["{0}{1}{2} · {3} points{4}","{0}{1}{2} · {3} 点{4}","{0}{1}{2} · {3}点{4}"],
  " (cái)": [" (dealer)","（庄家）","（親）"],
  ", hoà": [", draw",", 平局","、引き分け"],
  ", thắng": [", win","，赢","、勝ち"],
  "Rút": ["Hit","要牌","ヒット"],
  "Dằn": ["Stand","停牌","スタンド"],
  "Chưa đủ {0}, phải rút": ["Under {0}, must hit","不到 {0} 点，必须要牌","{0}未満なので引かなければなりません"],
  "Xì lát": ["Blackjack (Xì Lát)","二十一点（Xì Lát）","ブラックジャック（シー・ラット）"],
} satisfies Cat;
