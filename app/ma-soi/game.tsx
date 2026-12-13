'use client';
// Ma sói, máy làm quản trò: chọn vai, chuyền máy xem vai, đêm gọi từng vai, ngày cả làng chỉ tay.
import { Baloo_2 } from 'next/font/google';
import { MaSoi } from '../../lib/ma-soi/game';
import { PLAYERS } from '../../lib/ma-soi/rules';
import { Shell } from '../shell';
import { Deal } from './deal';
import { Setup } from './setup';
import { Village } from './village';

const font = Baloo_2({ subsets: ['latin', 'vietnamese'] });

const RULES = [
  '5–18 người ngồi quanh một máy, số ghế theo chiều kim đồng hồ. Chọn vai, rồi chuyền máy, mỗi người giữ nút để xem vai.',
  'Đêm: cả làng nhắm mắt. Máy gọi lần lượt từng vai, ai được gọi thì mở mắt, chạm vào máy rồi ngủ lại. Vai đã chết vẫn được gọi.',
  'Ngày: báo người bị loại, tranh luận 3 phút, đếm 3, 2, 1 cùng chỉ tay. Loại người bị chỉ nhiều nhất, hoặc không loại ai.',
  'Người đã bị loại không nói và không chỉ tay.',
  'Loại hết sói thì dân thắng. Số sói bằng số người còn lại thì sói thắng.',
  'Cặp đôi khác phe thắng nếu chỉ còn hai người. Người thổi sáo, sói trắng, thiên thần có điều kiện thắng riêng.',
  'Trưởng làng (tùy chọn): phiếu tính đôi, hòa thì quyết; chết thì chỉ người kế vị.',
  'Công dụng của từng vai xem ở màn chọn vai.',
];

export function Game() {
  return (
    <Shell game={MaSoi} title="Ma sói" players={PLAYERS} bots={false} rules={RULES}>
      {(state, moves) => (
        <>
          <div className={`ms-bg ${state.phase}`} />
          <div className={`ms ${font.className}`}>
            {state.phase === 'setup' ? <Setup state={state} moves={moves} />
              // key theo người xem: chuyền máy thì vai úp lại, nút "Xong" khoá lại.
              : state.phase === 'deal' ? <Deal key={state.viewing} state={state} moves={moves} />
              : <Village state={state} moves={moves} />}
          </div>
        </>
      )}
    </Shell>
  );
}
