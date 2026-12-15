'use client';

import { tr } from '../../lib/i18n';
import { brain } from '../../lib/xi-to/bot';
import { XiTo } from '../../lib/xi-to/game';
import { evaluate, HANDS } from '../../lib/poker';
import { BettingGame } from '../betting-game';

const RULES = [
  tr('Bộ 32 lá từ 7 tới A. Mỗi người 1 lá úp và 1 lá ngửa, mỗi vòng chia thêm 1 lá ngửa tới đủ 5.'),
  tr('Sau mỗi lần chia có một vòng tố, bài ngửa lớn nhất nói trước: úp, theo, hoặc tố thêm 1, 2, 5.'),
  tr('Thứ tự: thùng phá sảnh > tứ quý > cù lũ > thùng > sảnh > sám > thú > đôi > mậu thầu.'),
  tr('Chỉ tính điểm, không đặt tiền: mỗi ván góp 1 điểm vào gà, người thắng ăn gà, hoà thì chia.'),
];

export function Game() {
  return (
    <BettingGame game={XiTo} title={tr('Xì tố')} rules={RULES} brain={brain}
      faceUp={(i) => i > 0} label={(hand) => HANDS[evaluate(hand)[0]!]!} />
  );
}
