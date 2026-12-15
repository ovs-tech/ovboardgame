'use client';
// Ma sói, máy làm quản trò: chọn vai, chuyền máy xem vai, đêm gọi từng vai, ngày cả làng chỉ tay.
import { tr } from '../../lib/i18n';
import { Glyph } from '../card-art';
import { useMemo } from 'react';
import { brain } from '../../lib/ma-soi/bot';
import { MaSoi } from '../../lib/ma-soi/game';
import { MaSoiRoom } from '../../lib/ma-soi/room';
import { PLAYERS } from '../../lib/ma-soi/rules';
import { ROLE_IDS, ROLES, type Role, type Side } from '../../lib/ma-soi/roles';
import { CardDocs, type CardDoc } from '../card-info';
import { useBrain } from '../bot';
import { RoomScreen, useRoom } from '../net';
import { Shell, type Moves } from '../shell';
import { Bots } from './ring';
import { RoomTable } from './room';
import type { RoomState } from '../../lib/ma-soi/room';
import { Deal } from './deal';
import { Setup } from './setup';
import { Village } from './village';

const RULES = [
  tr('5–18 người ngồi quanh một máy, số ghế theo chiều kim đồng hồ. Chọn vai, rồi chuyền máy, mỗi người giữ nút để xem vai.'),
  tr('Đêm: cả làng nhắm mắt. Máy gọi lần lượt từng vai, ai được gọi thì mở mắt, chạm vào máy rồi ngủ lại. Vai đã chết vẫn được gọi.'),
  tr('Ngày: báo người bị loại, tranh luận 3 phút, đếm 3, 2, 1 cùng chỉ tay. Loại người bị chỉ nhiều nhất, hoặc không loại ai.'),
  tr('Người đã bị loại không nói và không chỉ tay.'),
  tr('Loại hết sói thì dân thắng. Số sói bằng số người còn lại thì sói thắng.'),
  tr('Cặp đôi khác phe thắng nếu chỉ còn hai người. Người thổi sáo, sói trắng, thiên thần có điều kiện thắng riêng.'),
  tr('Trưởng làng (tùy chọn): phiếu tính đôi, hòa thì quyết; chết thì chỉ người kế vị.'),
];
const SIDES: Record<Side, [string, string]> = { wolf: [tr('Phe sói'), '#ee8b8b'], village: [tr('Phe dân'), '#f3d36b'], solo: [tr('Phe thứ ba'), '#c4a5e0'] };
const DOCS: CardDoc[] = (Object.keys(SIDES) as Side[]).flatMap((side) =>
  ROLE_IDS.filter((r) => ROLES[r].side === side).map((r) => ({
    icon: <Glyph n={r} />, name: ROLES[r].name, note: ROLES[r].hint, group: SIDES[side][0], color: SIDES[side][1],
  })));

export function Game() {
  return <CardDocs.Provider value={DOCS}><Play /></CardDocs.Provider>;
}

function Play() {
  const { room, open, leave } = useRoom('ma-soi');
  if (room === undefined) return null;
  if (room) {
    return (
      <RoomScreen game={MaSoiRoom} rules={RULES} room={room} leave={leave}
        guests={Array.from({ length: room.devices - 1 }, (_, i) => tr('Người {0}', i + 2))}>
        {(state, moves, _meta, isBot) => <RoomTable state={state} moves={moves} seat={room.seat} isBot={isBot} />}
      </RoomScreen>
    );
  }
  return (
    <Shell game={MaSoi} players={PLAYERS} rules={RULES}
      onRoom={(n, bots) => open(n - bots, bots)} roomBots>
      {(state, moves, _, isBot) => (
        <Bots.Provider value={isBot}>
          <Robots state={state} moves={moves} isBot={isBot} />
          <div className={`ms-bg ${state.phase}`} />
          <div className="ms">
            {state.phase === 'setup' ? <Setup state={state} moves={moves} />
              // key theo người xem: chuyền máy thì vai úp lại, nút "Xong" khoá lại.
              : state.phase === 'deal' ? <Deal key={state.viewing} state={state} moves={moves} />
              : <Village state={state} moves={moves} />}
          </div>
        </Bots.Provider>
      )}
    </Shell>
  );
}

/** Một máy: ghế máy làm việc của mình, nước đi vào đúng hàm của game một máy (không có tham số ghế). */
function Robots({ state, moves, isBot }: { state: RoomState; moves: Moves; isBot: (seat: number) => boolean }) {
  const own = useMemo<Moves>(() => ({
    // Cả làng xem vai lần lượt: chỉ ghế đang cầm máy mới bấm "Xong" được.
    ready: (seat) => { if (seat === state.viewing) moves.seen!(); },
    act: (_seat, args) => moves.act!(args),
    shoot: (target) => moves.shoot!(target),
  }), [moves, state.viewing]);
  // Đêm: máy chờ lâu như người dậy, đừng để vai nào của máy lộ vì đi nhanh.
  // Chia vai: một máy chỉ ghế đang cầm máy mới bấm "Xong" được, ghế máy khác chưa tới lượt thì chờ.
  const ready = (seat: number) => isBot(seat) && (state.phase !== 'deal' || seat === state.viewing);
  useBrain(brain, state, own, ready, false, undefined, state.phase === 'night' ? [4000, 8000] : undefined);
  return null;
}
