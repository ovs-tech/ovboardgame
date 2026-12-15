// Bản dịch chữ của game "mam-com" (en, zh, ja). Khoá là câu tiếng Việt gốc.
import type { Cat } from '.';

export default {
  "Ba bữa. Mỗi lượt ai cũng chọn kín một món bày lên mâm mình, rồi chuyền phần còn lại cho người kế.": ["Three meals. Each turn everyone secretly picks one dish to put on their own tray, then passes the rest to the next player.","三顿饭。每回合每人秘密选一道菜放到自己的饭盘里，再把剩下的传给下家。","食事は3回。毎ターン、全員が秘密に料理を1つ選んで自分の膳に置き、残りを次の人に回します。"],
  "Mâm đủ Cơm, Canh, Món mặn, Rau được 10 điểm. Cặp Cơm với Món mặn còn lẻ được 3. Canh, mặn, rau lẻ được 1.": ["A tray with Rice, Soup, a Savoury dish and Vegetables scores 10. A leftover Rice with a Savoury dish pair scores 3. Leftover soup, savoury or vegetables score 1 each.","饭、汤、荤菜、蔬菜齐全的一盘得 10 分。多出的饭配荤菜一对得 3 分。多出的汤、荤菜、蔬菜各得 1 分。","ごはん・汁物・おかず・野菜がそろった膳は10点。余ったごはんとおかずのペアは3点。余った汁物・おかず・野菜は各1点。"],
  "Nước mắm thêm 2 điểm cho mỗi mâm đủ hoặc mỗi cặp cơm mặn.": ["Fish sauce adds 2 points for each full tray or each rice-and-savoury pair.","鱼露为每个齐全的饭盘或每对饭配荤菜加 2 分。","魚醤は、そろった膳または「ごはん＋おかず」のペア1つにつき2点を加えます。"],
  "Chè để dành tới cuối ván: ai nhiều nhất +6, ít nhất −6 (từ 3 người).": ["Dessert is saved to the end of the game: the most gets +6, the fewest −6 (from 3 players).","甜汤留到游戏结束：最多的 +6，最少的 −6（3 人起）。","甘味は最後まで取っておく：最も多い人が+6、最も少ない人が−6（3人以上）。"],
  "Đủ Cơm, Canh, Món mặn, Rau là một mâm 10 điểm. Lẻ Cơm và Món mặn ghép cặp được 3. Cơm lẻ một mình không có điểm.": ["Rice, Soup, a Savoury dish and Vegetables make a full 10-point tray. Leftover Rice and Savoury pair up for 3. Lone Rice scores nothing.","饭、汤、荤菜、蔬菜凑齐是 10 分的一盘。多出的饭与荤菜配对得 3 分。单独的饭不得分。","ごはん・汁物・おかず・野菜がそろうと10点の膳。余ったごはんとおかずのペアは3点。ごはんだけでは0点。"],
  "Một trong bốn món của mâm đủ. Lẻ thì được 1 điểm.": ["One of the four dishes of a full tray. On its own it scores 1 point.","齐全饭盘四道菜之一。单独得 1 分。","そろった膳の4品のうちの1つ。単独なら1点。"],
  "Một trong bốn món của mâm đủ. Ghép cặp với Cơm lẻ được 3 điểm, lẻ một mình được 1.": ["One of the four dishes of a full tray. Paired with a leftover Rice it scores 3; on its own it scores 1.","齐全饭盘四道菜之一。与多出的饭配对得 3 分，单独得 1 分。","そろった膳の4品のうちの1つ。余ったごはんと組むと3点、単独なら1点。"],
  "Thêm 2 điểm cho mỗi mâm đủ hoặc mỗi cặp Cơm với Món mặn. Không có mâm, cặp nào thì không tính.": ["Adds 2 points for each full tray or each pair of Rice and Savoury dish. Counts nothing if you have neither.","为每个齐全的饭盘或每对饭配荤菜加 2 分。两者都没有就不算分。","そろった膳、または「ごはん＋おかず」のペア1つにつき2点。どちらもなければ0点。"],
  "Không tính điểm trong bữa, để dành tới cuối ván: ai nhiều nhất +6, ít nhất −6 (từ 3 người).": ["Not scored during the meal; saved to the end of the game: the most gets +6, the fewest −6 (from 3 players).","用餐时不计分，留到游戏结束：最多的 +6，最少的 −6（3 人起）。","食事中は得点せず最後まで取っておく：最も多い人が+6、最も少ない人が−6（3人以上）。"],
  " = {0} · chè để dành {1}{2}": [" = {0} · dessert saved {1}{2}"," = {0} · 留着的甜汤 {1}{2}"," = {0} · 取っておいた甘味 {1}{2}"],
  "Chạm để gắp món": ["Tap to pick a dish","点一下夹菜","タップして料理を取る"],
  "Bữa mới": ["New meal","新的一顿","次の食事"],
  "Bữa {0}/{1}": ["Meal {0}/{1}","第 {0}/{1} 顿","食事 {0}/{1}"],
  "Mâm cơm nhà": ["Family Meal","家常饭桌","ごはんの膳"],
  "Cơm": ["Rice","米饭","ごはん"],
  "Món mặn": ["Savoury dish","荤菜","おかず"],
  "Nước mắm": ["Fish sauce","鱼露","魚醤"],
  "Chè": ["Dessert","甜汤","甘味"],
  "Bữa {0}: {1}": ["Meal {0}: {1}","第 {0} 顿：{1}","食事{0}：{1}"],
} satisfies Cat;
