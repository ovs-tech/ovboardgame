// Bản dịch chữ của game "pho-cho" (en, zh, ja). Khoá là câu tiếng Việt gốc.
import type { Cat } from '.';

export default {
  "Buôn bán 10 ngày. Mỗi lượt làm tối đa 3 việc: mua, bán, hoặc giao một đơn hàng.": ["Trade for 10 days. Each turn you may do up to 3 actions: buy, sell or deliver an order.","做 10 天买卖。每回合最多做 3 件事：买、卖或交一份订单。","10日間の商売。各ターン最大3回、買う・売る・注文を届けるのいずれかができます。"],
  "Mua theo giá chợ, mua xong giá lên 1. Bán được giá chợ trừ 1, bán xong giá tụt 1. Kho chứa 6 món.": ["Buy at the market price; after you buy, the price rises by 1. Sell for the market price minus 1; after you sell, the price falls by 1. The warehouse holds 6 goods.","按市价买，买完价格涨 1。卖价是市价减 1，卖完价格降 1。仓库能放 6 件货。","市場価格で買い、買うと価格が1上がります。売値は市場価格−1で、売ると価格が1下がります。倉庫には6品入ります。"],
  "Giao đơn: đủ đúng các món trên phiếu thì nhận tiền công, đơn mới treo lên.": ["Deliver an order: with exactly the goods on the slip, take the payment and a new order is hung up.","交订单：凑齐单子上的货就领工钱，再挂出新订单。","注文を届ける：伝票どおりの品をそろえると報酬がもらえ、新しい注文が掛かります。"],
  "Qua ngày, một món hút khách tăng giá, một món ế giảm giá.": ["At day's end, one good draws customers and rises in price, one is unsold and drops.","每天结束时，一种货吸引顾客涨价，一种滞销降价。","日が終わると、1つの品は客を集めて値上がり、1つは売れ残って値下がりします。"],
  "Hết 10 ngày, hàng tồn bán xổ nửa giá. Ai nhiều tiền nhất thắng.": ["After 10 days, leftover stock sells off at half price. The richest player wins.","10 天后，剩货半价甩卖。钱最多的人获胜。","10日後、残った在庫は半額で処分。一番お金持ちの人の勝ち。"],
  "trống": ["empty","空","空"],
  "Bán {0}": ["Sell {0}","卖 {0}","{0}を売る"],
  "Hết lượt (còn {0} việc)": ["End turn ({0} actions left)","结束回合（还剩 {0} 件事）","ターン終了（あと{0}回）"],
  "Chợ mới": ["New market","新市场","新しい市場"],
  "Ngày {0}/{1}": ["Day {0}/{1}","第 {0}/{1} 天","{0}/{1}日目"],
  "Phố chợ": ["Market Street","集市街","市場通り"],
  "Lụa": ["Silk","丝绸","絹"],
  "Gốm": ["Ceramics","陶器","陶器"],
  "Trà": ["Tea","茶叶","お茶"],
  "Đèn": ["Lanterns","灯笼","ランタン"],
  "Chợ mở cửa": ["The market opens","集市开张","市場が開く"],
  "{0} hút khách, {1} ế": ["{0} draws customers, {1} goes unsold","{0}吸引顾客，{1}滞销","{0}は客を集め、{1}は売れ残り"],
} satisfies Cat;
