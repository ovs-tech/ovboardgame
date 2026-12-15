'use client';

import { tr } from '../../lib/i18n';
import { named } from '../../lib/names';
import { bot } from '../../lib/co-tuong/bot';
import { CoTuong } from '../../lib/co-tuong/game';
import { inCheck, legalMoves, newGame } from '../../lib/co-tuong/rules';
import { GridGame } from '../grid-game';
import { Shell } from '../shell';

const RULES = [
  tr('Luật cờ tướng chuẩn: cản chân mã, cản mắt tượng, pháo ăn qua ngòi, không được lộ mặt tướng.'),
  tr('Hết nước đi là thua.'),
  tr('Hoà khi lặp thế 3 lần hoặc 60 nước không ăn quân (chưa phân xử trường chiếu).'),
];
const NAMES: Record<string, string> = {
  K: '帥', A: '仕', E: '相', H: '傌', R: '俥', C: '炮', P: '兵',
  k: '將', a: '士', e: '象', h: '馬', r: '車', c: '砲', p: '卒',
};

const line = (x1: number, y1: number, x2: number, y2: number) => (
  <line key={`${x1},${y1},${x2},${y2}`} x1={x1 + 0.5} y1={y1 + 0.5} x2={x2 + 0.5} y2={y2 + 0.5} stroke="#5b4127" strokeWidth={0.03} />
);
const background = (
  <>
    <rect className="board-base" width={9} height={10} fill="#ecd9ae" />
    {Array.from({ length: 10 }, (_, y) => line(0, y, 8, y))}
    {Array.from({ length: 9 }, (_, x) =>
      // Sông: các đường dọc ở giữa bị ngắt.
      x === 0 || x === 8 ? line(x, 0, x, 9) : [line(x, 0, x, 4), line(x, 5, x, 9)],
    )}
    {[0, 7].flatMap((y) => [line(3, y, 5, y + 2), line(5, y, 3, y + 2)])}
  </>
);

export function Game() {
  return (
    <Shell game={CoTuong} players={[2]} rules={RULES} rooms>
      {(state, moves, rematch, isBot, me) => (
        <GridGame me={me} isBot={isBot} think={() => bot(state)} state={state} moves={moves} rematch={rematch} names={[named(0, tr('Đỏ')), named(1, tr('Đen'))]}
          legal={legalMoves(state)} check={inCheck(state.board, state.turn)}
          cols={9} rows={10} initial={newGame().board} background={background}
          piece={(p) => (
            <g className={p === p.toUpperCase() ? 'xq red' : 'xq'}>
              <circle r={0.43} />
              <text>{NAMES[p]}</text>
            </g>
          )} />
      )}
    </Shell>
  );
}
