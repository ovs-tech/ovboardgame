'use client';

import { tr } from '../../lib/i18n';
import { brain } from '../../lib/lieng/bot';
import { Lieng } from '../../lib/lieng/game';
import { threeName } from '../../lib/three';
import { BettingGame } from '../betting-game';

const RULES = [
  tr('Mỗi người 3 lá úp, kéo lưng bài để nặn. Một vòng tố: úp, theo, hoặc tố thêm 1, 2, 5 (tối đa 3 lần tố).'),
  tr('Sáp (3 lá cùng số) > liêng (3 lá liền nhau, A-2-3 tới Q-K-A) > ba tây (J, Q, K) > số nút.'),
  tr('Bằng nhau thì so lá lớn nhất, rồi tới chất ♠ < ♣ < ♦ < ♥.'),
  tr('Chỉ tính điểm, không đặt tiền: mỗi ván góp 1 điểm vào gà, người thắng ăn gà.'),
];

export function Game() {
  return <BettingGame game={Lieng} title={tr('Liêng')} rules={RULES} brain={brain} faceUp={() => false} label={threeName} />;
}
