'use client';

import { tr } from '../../lib/i18n';
import { named } from '../../lib/names';
import { bot } from '../../lib/co-vua/bot';
import { CoVua } from '../../lib/co-vua/game';
import { inCheck, legalMoves, newGame } from '../../lib/co-vua/rules';
import { GridGame } from '../grid-game';
import { Shell } from '../shell';

const RULES = [
  tr('Luật cờ vua chuẩn: có nhập thành, bắt tốt qua đường, phong cấp.'),
  tr('Hoà khi hết nước mà không bị chiếu, lặp thế 3 lần, 50 nước không ăn quân hay đi tốt, hoặc không đủ quân chiếu hết.'),
];
// U+FE0E giữ quân cờ ở dạng chữ, không thành emoji.
const GLYPHS: Record<string, string> = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };

const background = Array.from({ length: 64 }, (_, i) => (
  <rect key={i} x={i % 8} y={i >> 3} width={1} height={1} fill={((i % 8) + (i >> 3)) % 2 ? '#8f6b4a' : '#ecdcbc'} />
));

export function Game() {
  return (
    <Shell game={CoVua} players={[2]} rules={RULES} rooms>
      {(state, moves, rematch, isBot, me) => (
        <GridGame me={me} isBot={isBot} think={() => bot(state)} state={state} moves={moves} rematch={rematch} names={[named(0, tr('Trắng')), named(1, tr('Đen'))]}
          legal={legalMoves(state)} check={inCheck(state.board, state.turn)}
          cols={8} rows={8} initial={newGame().board} background={background}
          piece={(p) => (
            <text className={p === p.toUpperCase() ? 'chess white' : 'chess black'}>{GLYPHS[p.toLowerCase()] + '︎'}</text>
          )} />
      )}
    </Shell>
  );
}
