// Bản dịch chữ của game "co-tuong" (en, zh, ja). Khoá là câu tiếng Việt gốc.
import type { Cat } from '.';

export default {
  "Luật cờ tướng chuẩn: cản chân mã, cản mắt tượng, pháo ăn qua ngòi, không được lộ mặt tướng.": ["Standard xiangqi rules: horse leg blocking, elephant eye blocking, cannons capture by jumping over a screen, and the generals may not face each other.","标准象棋规则：蹩马腿、塞象眼、炮隔子吃子、将帅不能对面。","標準的なシャンチーのルール：馬の足止め、象の目止め、砲は駒を1つ飛び越えて取る、将どうしは向かい合えない。"],
  "Hết nước đi là thua.": ["No legal move means you lose.","无棋可走就输。","動かせる手がなければ負け。"],
  "Hoà khi lặp thế 3 lần hoặc 60 nước không ăn quân (chưa phân xử trường chiếu).": ["A draw by threefold repetition or 60 moves without a capture (perpetual check is not yet adjudicated).","三次重复局面或 60 步没有吃子判和（长将尚未裁决）。","同じ局面が3回、または60手取りなしで引き分け（連続王手の判定はまだありません）。"],
  "Cờ tướng": ["Xiangqi","中国象棋","シャンチー"],
} satisfies Cat;
