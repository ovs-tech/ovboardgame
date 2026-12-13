'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { feedback } from '../../lib/feedback';
import { MatDanh } from '../../lib/mat-danh/game';
import { remaining, spymaster, type State } from '../../lib/mat-danh/rules';
import { NetMatch, useRoom, type Room } from '../net';
import { appUrl, Qr, SendButton } from '../report';
import { Shell, type Moves } from '../shell';

const RULES = [
  'Chia hai đội Đỏ và Xanh, mỗi đội một đội trưởng. Đội đi trước có 9 từ, đội kia 8.',
  'Chỉ hai đội trưởng được xem sơ đồ màu: giữ nút "Xem sơ đồ" và che máy.',
  'Đội trưởng gợi ý một từ và một số: số từ trên bàn liên quan đến gợi ý.',
  'Đội mình chạm từ để đoán, tối đa số đó cộng 1. Trúng màu mình thì đoán tiếp, sai thì mất lượt.',
  'Chạm trúng sát thủ là thua ngay. Lật hết từ của đội mình thì thắng.',
];
const TEAMS = ['Đỏ', 'Xanh'];
const PAINT = ['#d64545', '#3d7ec9', '#cbb994', '#1d1d24'];

/** `seat` null: một máy cho cả bàn. 0: bàn chung của phòng. 1, 2: máy đội trưởng. */
function Round({ state, moves, rematch, seat = null }: { state: State; moves: Moves; rematch: () => void; seat?: number | null }) {
  const { words, key, shown, team, clue, left, over, winner } = state;
  const [held, setPeek] = useState(false);
  const master = seat !== null && seat > 0;
  const peek = held || master; // máy đội trưởng luôn thấy sơ đồ
  const mine = seat === null || seat === spymaster(team); // máy này được báo gợi ý
  const [text, setText] = useState('');
  const [count, setCount] = useState(1);
  useEffect(() => { setText(''); setCount(1); setPeek(false); }, [team, clue]);
  useEffect(() => { feedback(over ? 'win' : 'step'); }, [shown.join(), over]);

  return (
    <div className="split">
      <p className="status" style={{ color: PAINT[winner ?? team] }}>
        {over ? `Đội ${TEAMS[winner!]} thắng!` : `Lượt đội ${TEAMS[team]}`} · Đỏ còn {remaining(state, 0)} · Xanh còn {remaining(state, 1)}
      </p>
      <div className="words">
        {words.map((w, i) => {
          const colour = shown[i] || peek || over ? PAINT[key[i]!] : undefined;
          return (
            <button key={i} disabled={over || shown[i] || !clue || peek} onClick={() => moves.guess!(i)}
              className={shown[i] ? 'open' : ''} style={colour ? { background: colour, color: key[i] === 2 ? '#2a1d16' : '#fff' } : undefined}>
              {w}
            </button>
          );
        })}
      </div>
      {over ? !master && <button className="big small" onClick={rematch}>Ván mới</button> : clue ? (
        <div className="row">
          <p className="status">“{clue.text}” · {clue.count} — còn đoán {left}</p>
          {!master && <button className="big small" disabled={left > clue.count} onClick={() => moves.stop!()}>Thôi</button>}
        </div>
      ) : !mine ? (
        <p className="status">Chờ đội trưởng {TEAMS[team]} gợi ý…</p>
      ) : (
        <form className="row clue" onSubmit={(e) => { e.preventDefault(); moves.hint!(text, count); }}>
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder={`Đội trưởng ${TEAMS[team]} gợi ý`} aria-label="Gợi ý" />
          <select value={count} onChange={(e) => setCount(Number(e.target.value))} aria-label="Số từ">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <option key={n}>{n}</option>)}
          </select>
          <button className="big small primary">Báo</button>
        </form>
      )}
      {!over && seat === null && (
        <button className="outline-btn" onPointerDown={() => setPeek(true)} onPointerUp={() => setPeek(false)}
          onPointerLeave={() => setPeek(false)} onPointerCancel={() => setPeek(false)} onContextMenu={(e) => e.preventDefault()}>
          Giữ để xem sơ đồ (đội trưởng)
        </button>
      )}
    </div>
  );
}

/** Phòng nhiều máy: bàn chung ở máy chủ phòng, mỗi đội trưởng một máy. */
function Online({ room, leave }: { room: Room; leave: () => void }) {
  const [invite, setInvite] = useState(true);
  return (
    <main className="screen game">
      <header style={{ display: 'flex', justifyContent: 'space-between', gap: 24 }}>
        <button className="link" onClick={() => { if (confirm(room.seat ? 'Rời phòng?' : 'Đóng phòng? Ván đang chơi sẽ mất.')) leave(); }}>
          {room.seat ? 'Rời phòng' : 'Đóng phòng'}
        </button>
        <Link href="/" className="back">Cất hộp</Link>
      </header>
      {room.seat > 0 && <p className="hint">Máy của đội trưởng {TEAMS[room.seat - 1]}. Đừng cho người khác xem.</p>}
      <NetMatch game={MatDanh} devices={3} room={room}>
        {(state, moves, joined) => (
          <>
            {room.seat === 0 && (
              <>
                <button className="link" onClick={() => setInvite(!invite)}>
                  {TEAMS.map((t, i) => `Đội trưởng ${t}: ${joined[spymaster(i)] ? 'đã vào' : 'chưa vào'}`).join(' · ')}
                </button>
                {invite && !TEAMS.every((_, i) => joined[spymaster(i)]) && (
                  <div className="row">
                    {TEAMS.map((t, i) => {
                      const url = appUrl(`/mat-danh/?phong=${room.id}&ghe=${spymaster(i)}`);
                      return (
                        <div key={t}>
                          <Qr url={url} caption={`Đội trưởng ${t} quét`} />
                          <SendButton label="Gửi link" text={`Vào làm đội trưởng ${t}`} url={url} />
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
            <Round state={state} moves={moves} seat={room.seat} rematch={() => moves.redeal!()} />
          </>
        )}
      </NetMatch>
    </main>
  );
}

export function Game() {
  const { room, open, leave } = useRoom('mat-danh');
  if (room === undefined) return null;
  if (room) return <Online room={room} leave={leave} />;
  return (
    <Shell game={MatDanh} players={[4, 5, 6, 7, 8]} rules={RULES}
      extra={<button className="link" onClick={open}>Chơi nhiều máy: đội trưởng xem sơ đồ trên máy riêng</button>}>
      {(state, moves, rematch) => <Round state={state} moves={moves} rematch={rematch} />}
    </Shell>
  );
}
