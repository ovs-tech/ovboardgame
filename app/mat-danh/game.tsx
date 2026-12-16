'use client';

import { tr } from '../../lib/i18n';
import { useEffect, useState } from 'react';
import { feedback } from '../../lib/feedback';
import { BOT_TEAM, brain } from '../../lib/mat-danh/bot';
import { MatDanh } from '../../lib/mat-danh/game';
import { remaining, spymaster, type State } from '../../lib/mat-danh/rules';
import { useBrain } from '../bot';
import { RoomScreen, useRoom } from '../net';
import { Shell, type Moves } from '../shell';

const RULES = [
  tr('Chia hai đội Đỏ và Xanh, mỗi đội một đội trưởng. Đội đi trước có 9 từ, đội kia 8.'),
  tr('Chỉ hai đội trưởng được xem sơ đồ màu: giữ nút "Xem sơ đồ" và che máy.'),
  tr('Đội trưởng gợi ý một từ và một số: số từ trên bàn liên quan đến gợi ý.'),
  tr('Đội mình chạm từ để đoán, tối đa số đó cộng 1. Trúng màu mình thì đoán tiếp, sai thì mất lượt.'),
  tr('Chạm trúng sát thủ là thua ngay. Lật hết từ của đội mình thì thắng.'),
];
const TEAMS = [tr('Đỏ'), tr('Xanh')];
const PAINT = ['#d64545', '#3d7ec9', '#cbb994', '#1d1d24'];

/** `seat` null: một máy cho cả bàn. 0: bàn chung của phòng. 1, 2: máy đội trưởng. */
function Round({ state, moves, rematch, seat = null, bots = 0, isBot }: { state: State; moves: Moves; rematch: () => void; seat?: number | null; bots?: number; isBot: (seat: number) => boolean }) {
  const { words, key, shown, team, clue, left, over, winner } = state;
  const [held, setPeek] = useState(false);
  const master = seat !== null && seat > 0;
  // Máy chơi cả đội Xanh: đội trưởng gợi ý và cả bàn đoán. Một máy: bàn có máy chơi thay; phòng: ghế đội trưởng Xanh là máy.
  const robot = bots > 0 && team === BOT_TEAM;
  useBrain(brain, state, moves, isBot);
  const peek = held || master; // máy đội trưởng luôn thấy sơ đồ
  const mine = !robot && (seat === null || seat === spymaster(team)); // máy này được báo gợi ý
  const [text, setText] = useState('');
  const [count, setCount] = useState(1);
  useEffect(() => { setText(''); setCount(1); setPeek(false); }, [team, clue]);
  useEffect(() => { feedback(over ? 'win' : 'step'); }, [shown.join(), over]);

  return (
    <div className="split codewords">
      <p className="status" style={{ color: PAINT[winner ?? team] }}>{tr('{0} · Đỏ còn {1} · Xanh còn {2}', over ? tr('Đội {0} thắng!', TEAMS[winner!]) : tr('Lượt đội {0}', TEAMS[team]), remaining(state, 0), remaining(state, 1))}</p>
      <div className="words">
        {words.map((w, i) => {
          const colour = shown[i] || peek || over ? PAINT[key[i]!] : undefined;
          return (
            <button key={i} disabled={over || shown[i] || !clue || peek || robot} onClick={() => moves.guess!(i)}
              className={shown[i] ? 'open' : ''} style={colour ? { background: colour, color: key[i] === 2 ? '#2a1d16' : '#fff' } : undefined}>
              {w}
            </button>
          );
        })}
      </div>
      {over ? !master && <button className="big small" onClick={rematch}>{tr('Ván mới')}</button> : clue ? (
        <div className="row">
          <p className="status">{tr('“{0}” · {1} — còn đoán {2}', clue.text, clue.count, left)}</p>
          {!master && !robot && <button className="big small" disabled={left > clue.count} onClick={() => moves.stop!()}>{tr('Thôi')}</button>}
        </div>
      ) : robot ? (
        <p className="status">{tr('Máy (đội {0}) đang gợi ý…', TEAMS[team])}</p>
      ) : !mine ? (
        <p className="status">{tr('Chờ đội trưởng {0} gợi ý…', TEAMS[team])}</p>
      ) : (
        <form className="row clue" onSubmit={(e) => { e.preventDefault(); moves.hint!(text, count); }}>
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder={tr('Đội trưởng {0} gợi ý', TEAMS[team])} aria-label={tr('Gợi ý')} />
          <select value={count} onChange={(e) => setCount(Number(e.target.value))} aria-label={tr('Số từ')}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <option key={n}>{n}</option>)}
          </select>
          <button className="big small primary">{tr('Báo')}</button>
        </form>
      )}
      {!over && seat === null && !robot && (
        <button className="outline-btn" onPointerDown={() => setPeek(true)} onPointerUp={() => setPeek(false)}
          onPointerLeave={() => setPeek(false)} onPointerCancel={() => setPeek(false)} onContextMenu={(e) => e.preventDefault()}>{tr('Giữ để xem sơ đồ (đội trưởng)')}</button>
      )}
    </div>
  );
}

export function Game() {
  const { room, open, leave } = useRoom('mat-danh');
  if (room === undefined) return null;
  if (room) {
    // Bàn chung ở máy chủ phòng, mỗi đội trưởng một máy (ghế 1, 2).
    return (
      <RoomScreen game={MatDanh} rules={RULES} room={room} leave={leave} guests={TEAMS.slice(0, room.devices - 1).map((t) => tr('Đội trưởng {0}', t))}
        note={tr('Máy của đội trưởng {0}. Đừng cho người khác xem.', TEAMS[room.seat - 1])}>
        {(state, moves, _meta, isBot) => <Round state={state} moves={moves} seat={room.seat} rematch={() => moves.redeal!()} bots={room.bots} isBot={isBot} />}
      </RoomScreen>
    );
  }
  return (
    <Shell game={MatDanh} players={[4, 5, 6, 7, 8]} rules={RULES} teams
      onRoom={(_, bots) => (bots ? open(2, 1) : open(3))} roomBots roomLabel={tr('đội trưởng xem sơ đồ trên máy riêng')}>
      {(state, moves, rematch, _, __, bots) => (
        // Một máy chỉ có một ghế bấm: máy chơi đội Xanh nên coi ghế đội trưởng Xanh là máy.
        <Round state={state} moves={moves} rematch={rematch} bots={bots} isBot={(seat) => bots > 0 && seat === spymaster(BOT_TEAM)} />
      )}
    </Shell>
  );
}
