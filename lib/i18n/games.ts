// Tên và lời giới thiệu của từng hộp game ở các ngôn ngữ khác tiếng Việt (tiếng Việt nằm ở app/games.ts).
// Thêm game mới thì thêm một dòng ở đây; test sẽ báo nếu thiếu.
import type { Lang } from './lang';

type Words = { name: string; about: string };
export const GAME_TEXT: Record<string, Record<Exclude<Lang, 'vi'>, Words>> = {
  'ca-ngua': {
    en: { name: 'Horse Race', about: 'Roll the dice and race your horses home. Land on an opponent and kick them out.' },
    zh: { name: '骰子赛马', about: '掷骰子，赛马回家。落在对手的格子上就把他踢回去。' },
    ja: { name: 'お馬さんレース', about: 'サイコロを振って馬をゴールへ。相手のマスに止まれば蹴り出せる。' },
  },
  'ti-phu': {
    en: { name: 'Land Tycoon', about: 'Travel round the board, buy Vietnamese landmarks, collect rent.' },
    zh: { name: '地产大亨', about: '绕着棋盘走，买下越南的名胜，收租金。' },
    ja: { name: '土地大富豪', about: '盤を一周して、ベトナムの名所を買い、家賃を集める。' },
  },
  caro: {
    en: { name: 'Gomoku', about: 'Connect five stones in a row before your opponent.' },
    zh: { name: '五子棋', about: '抢在对手之前连成五子。' },
    ja: { name: '五目並べ', about: '相手より先に5つ並べる。' },
  },
  'ban-thuyen': {
    en: { name: 'Battleship', about: "Hide your fleet, guess squares and sink the opponent's ships." },
    zh: { name: '海战棋', about: '藏好舰队，猜格子，击沉对手的船。' },
    ja: { name: '海戦ゲーム', about: '艦隊を隠し、マスを当てて相手の船を沈める。' },
  },
  'co-vua': {
    en: { name: 'Chess', about: "Checkmate your opponent's king." },
    zh: { name: '国际象棋', about: '将死对方的王。' },
    ja: { name: 'チェス', about: '相手のキングをチェックメイトする。' },
  },
  'co-tuong': {
    en: { name: 'Xiangqi', about: "Checkmate the general across the river." },
    zh: { name: '中国象棋', about: '将死河对面的将帅。' },
    ja: { name: 'シャンチー', about: '川の向こうの将を詰ませる。' },
  },
  'tien-len': {
    en: { name: 'Tiến Lên', about: 'Be the first to empty your hand.' },
    zh: { name: '前进牌', about: '最先出完手牌的人获胜。' },
    ja: { name: 'ティエンレン', about: '最初に手札をなくした人の勝ち。' },
  },
  'bai-cao': {
    en: { name: 'Bài Cào', about: 'Three cards, compare the points.' },
    zh: { name: '三张比点', about: '三张牌，比点数。' },
    ja: { name: 'バイカオ', about: '3枚のカードで点数を競う。' },
  },
  'xi-lat': {
    en: { name: 'Blackjack', about: 'Draw as close to 21 as you can without busting. Squeeze your cards by hand.' },
    zh: { name: '二十一点', about: '抽牌尽量接近 21 点又不爆。亲手搓牌。' },
    ja: { name: 'ブラックジャック', about: '21に近づけつつオーバーしないように引く。カードは手でめくる。' },
  },
  'phom': {
    en: { name: 'Phỏm', about: 'Take cards, form melds, lowest leftover points wins.' },
    zh: { name: '越南拉米', about: '吃牌、组成牌组，剩余点数最少者获胜。' },
    ja: { name: 'フォム', about: 'カードを取り、組を作り、残りの点が最も少ない人の勝ち。' },
  },
  'mau-binh': {
    en: { name: 'Mậu Binh', about: 'Arrange 13 cards into 3 hands and compare each hand.' },
    zh: { name: '十三张', about: '把 13 张牌摆成三墩，逐墩比较。' },
    ja: { name: 'マウビン', about: '13枚を3つの組に並べ、組ごとに比べる。' },
  },
  'cat-te': {
    en: { name: 'Cát Tê', about: 'Six cards, win the final round.' },
    zh: { name: '六张牌', about: '六张牌，争夺最后一轮。' },
    ja: { name: 'カッテー', about: '6枚のカードで最終ラウンドを争う。' },
  },
  'lieng': {
    en: { name: 'Liêng', about: 'Three cards, raise with pretend points.' },
    zh: { name: '三张加注', about: '三张牌，用虚拟分数加注。' },
    ja: { name: 'リエン', about: '3枚のカードで、仮想ポイントを賭ける。' },
  },
  'xi-to': {
    en: { name: 'Stud Poker', about: 'Reveal cards one by one and raise with pretend points.' },
    zh: { name: '梭哈', about: '一张张翻牌，用虚拟分数加注。' },
    ja: { name: 'スタッドポーカー', about: '1枚ずつ開き、仮想ポイントで賭ける。' },
  },
  'ma-soi': {
    en: { name: 'Werewolf', about: 'Hide your role, find the wolves. The app is the narrator.' },
    zh: { name: '狼人杀', about: '隐藏身份，找出狼人。由应用担任主持人。' },
    ja: { name: '人狼', about: '役職を隠して人狼を探す。アプリが進行役。' },
  },
  'noi-gian': {
    en: { name: 'Traitors', about: 'Form teams for missions and spot the saboteur.' },
    zh: { name: '内奸', about: '组队出任务，揪出暗中破坏的人。' },
    ja: { name: '裏切り者', about: 'チームを組んで任務に出て、妨害する者を見抜く。' },
  },
  'o-an-quan': {
    en: { name: 'Ô Ăn Quan', about: 'Sow pebbles, capture pieces, win the big stones.' },
    zh: { name: '吃官棋', about: '撒石子，吃子，夺取大子。' },
    ja: { name: 'オー・アン・クアン', about: '小石を撒いて、石を取り、大きな石を勝ち取る。' },
  },
  'lo-to': {
    en: { name: 'Lô Tô', about: 'The machine draws numbers; complete a row and shout Kinh.' },
    zh: { name: '越南宾果', about: '机器摇号，凑满一行就喊"Kinh"。' },
    ja: { name: 'ロト', about: '番号が出て、1列そろったら「キン」と叫ぶ。' },
  },
  'rut-go': {
    en: { name: 'Pull the Sticks', about: 'Pull sticks one by one without toppling the tower.' },
    zh: { name: '抽木条', about: '一根根抽，别让塔倒下。' },
    ja: { name: '棒抜きタワー', about: '1本ずつ抜いて、タワーを崩さないように。' },
  },
  'sac-mau': {
    en: { name: 'Colour Cards', about: 'Match colour or number, and remember to call your last card.' },
    zh: { name: '彩色牌', about: '同色或同数字，记得喊"只剩一张"。' },
    ja: { name: 'カラーカード', about: '同じ色か同じ数字を出す。残り1枚の宣言を忘れずに。' },
  },
  'bom-hen-gio': {
    en: { name: 'Time Bomb', about: "Don't draw the bomb. Push, dodge, block each other." },
    zh: { name: '定时炸弹', about: '别抽到炸弹。逼迫、躲闪、互相阻挡。' },
    ja: { name: 'タイムボム', about: '爆弾を引かないで。押し付け、よけ、邪魔し合う。' },
  },
  'dau-sung': {
    en: { name: 'Frontier Showdown', about: 'Hidden roles, a shootout in a frontier town.' },
    zh: { name: '边镇枪战', about: '隐藏身份，在边境小镇里互相开枪。' },
    ja: { name: '辺境のガンファイト', about: '役職を隠して、辺境の町で撃ち合う。' },
  },
  'lat-gach': {
    en: { name: 'Tile Laying', about: 'Collect same-colour tiles and tile your wall for points.' },
    zh: { name: '铺砖', about: '收集同色瓷砖，铺墙得分。' },
    ja: { name: 'タイル敷き', about: '同じ色のタイルを集めて壁に敷き、得点にする。' },
  },
  'tho-ngoc': {
    en: { name: 'Gem Merchant', about: 'Collect gems, buy cards, attract nobles.' },
    zh: { name: '宝石商人', about: '收集宝石，购买卡牌，吸引贵族。' },
    ja: { name: '宝石商人', about: '宝石を集め、カードを買い、貴族を招く。' },
  },
  'mat-danh': {
    en: { name: 'Codenames', about: 'Two teams guess words from one-word clues.' },
    zh: { name: '行动代号', about: '两队根据一个词的提示猜词。' },
    ja: { name: 'コードネーム', about: '2チームが一言のヒントから言葉を当てる。' },
  },
  'tranh-mong': {
    en: { name: 'Dream Pictures', about: 'Give a one-line clue for your picture and guess each other.' },
    zh: { name: '梦境画片', about: '为你的画片说一句话，互相猜。' },
    ja: { name: '夢の絵札', about: '絵札に一言そえて、お互いの意図を当てる。' },
  },
  'ghep-dat': {
    en: { name: 'Land Tiles', about: 'Join tiles into a map and place followers to claim land.' },
    zh: { name: '拼地', about: '把板块拼成地图，放置随从占地。' },
    ja: { name: '陣取りタイル', about: 'タイルをつなげて地図を作り、手下を置いて土地を取る。' },
  },
  'dao-hoang': {
    en: { name: 'Island Settlers', about: 'Gather resources, build roads, found villages.' },
    zh: { name: '开拓岛屿', about: '收集资源，修路，建村。' },
    ja: { name: '開拓の島', about: '資源を集め、道を作り、村を建てる。' },
  },
  'song-thanh': {
    en: { name: 'Twin Cities', about: 'Two cities race: take cards, raise wonders, hold the border, gather learning.' },
    zh: { name: '双城', about: '两座城竞赛：取牌、建奇观、守边界、集学识。' },
    ja: { name: '双子の街', about: '二つの街が競う。カードを取り、不思議を建て、国境を守り、学問を集める。' },
  },
  'lap-ban': {
    en: { name: 'Highland Clans', about: 'Pick a column, found your village in the mountains, win six stars.' },
    zh: { name: '立寨', about: '选一列行动，在山区立寨，先得六颗星。' },
    ja: { name: '山の里づくり', about: '行動の列を選び、山に里を築き、星6つを目指す。' },
  },
  'lang-nghe': {
    en: { name: 'Village Crafts', about: 'Place workers, build your deck, win renown among three villages.' },
    zh: { name: '手艺村', about: '派工匠占位，充实牌组，在三个村子里争声望。' },
    ja: { name: '職人の里', about: '職人を置き、山札を育て、三つの里で名声を競う。' },
  },
  'ky-quan': {
    en: { name: 'Seven Wonders', about: 'Pick a card, pass the rest, build your wonder.' },
    zh: { name: '奇观', about: '选一张牌，把剩下的传给下家，建造奇观。' },
    ja: { name: '七不思議', about: '1枚選び、残りを回して、不思議を建てる。' },
  },
  'cho-noi': {
    en: { name: 'Floating Market', about: 'Row along the river, set up stalls, buy cards, honour the gods.' },
    zh: { name: '水上集市', about: '沿河划船，搭摊位，买牌，敬神。' },
    ja: { name: '水上マーケット', about: '川に沿って舟をこぎ、屋台を建て、カードを買い、神に仕える。' },
  },
  'mam-com': {
    en: { name: 'Family Meal', about: 'Pick dishes, pass the tray, set a full meal.' },
    zh: { name: '家常饭桌', about: '夹菜、传盘，摆满一桌饭。' },
    ja: { name: 'ごはんの膳', about: 'おかずを選び、膳を回して、そろった食卓を作る。' },
  },
  'pho-cho': {
    en: { name: 'Market Street', about: 'Buy low, sell high, fill customers\' orders.' },
    zh: { name: '集市街', about: '低买高卖，完成客人的订单。' },
    ja: { name: '市場通り', about: '安く買って高く売り、お客さんの注文に応える。' },
  },
  'giu-ai': {
    en: { name: 'Hold the Pass', about: 'Move your troops to win seven passes.' },
    zh: { name: '守关', about: '调兵遣将，夺取七个关隘。' },
    ja: { name: '関所守り', about: '兵を動かして7つの関所を取る。' },
  },
  'mat-tham': {
    en: { name: 'Code Detective', about: "Guess your opponent's secret number sequence." },
    zh: { name: '密码侦探', about: '猜出对手的秘密数字串。' },
    ja: { name: '暗号探偵', about: '相手の秘密の数列を当てる。' },
  },
  'tru-yeu': {
    en: { name: 'Demon Slayers', about: 'The whole team crosses four regions, fights monsters, defeats the boss.' },
    zh: { name: '除妖', about: '全队穿越四个地区，打怪，击败首领。' },
    ja: { name: '妖怪退治', about: 'チーム全員で4つの地域を進み、妖怪を倒し、ボスを討つ。' },
  },
  'thap-den': {
    en: { name: 'Light the Lanterns', about: 'Guess how many tricks you take; get it right and your lantern lights.' },
    zh: { name: '点灯', about: '猜自己能赢几墩，猜对就点亮灯。' },
    ja: { name: '灯りをともす', about: '取れるトリック数を予想し、当たれば灯りがともる。' },
  },
};
