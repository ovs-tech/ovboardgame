'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { stepToward } from '../../lib/ca-ngua/anim';
import { CaNgua, toState } from '../../lib/ca-ngua/game';
import { current, legalMoves } from '../../lib/ca-ngua/rules';
import { feedback, isMuted, setMuted, unlockAudio } from '../../lib/feedback';
import { useLocalMatch } from '../../lib/use-local-match';
import { Board, COLORS, NAMES } from './board';
import { Rules, SettingsForm, useSettings } from './settings';

// Vẽ bằng SVG vì ký tự ⚀..⚅ hiển thị khác nhau giữa các máy.
const PIPS = ['4', '0,8', '0,4,8', '0,2,6,8', '0,2,4,6,8', '0,2,3,5,6,8'];

function Face({ n, size }: { n: number; size: number }) {
  return (
    <svg viewBox="0 0 3 3" width={size} height={size} aria-hidden>
      {PIPS[n - 1]!.split(',').map(Number).map((i) => (
        <circle key={i} cx={(i % 3) + 0.5} cy={Math.floor(i / 3) + 0.5} r={0.32} fill="currentColor" />
      ))}
    </svg>
  );
}

/** Vị trí đang hiển thị, đuổi theo vị trí thật từng ô một. */
function useHorses(target: number[][] | undefined) {
  const [shown, setShown] = useState(target);
  const step = shown && target ? stepToward(shown, target) : null;
  useEffect(() => {
    // Lần đầu (mở ván, tải lại trang) đặt thẳng vào chỗ.
    if (!shown || !target) return setShown(target);
    if (!step) return;
    const timer = setTimeout(() => {
      setShown(step.horses);
      feedback(step.kicked ? 'kick' : 'step');
    }, step.kicked ? 250 : 160);
    return () => clearTimeout(timer);
  });
  return { horses: shown ?? target, moving: step !== null };
}

/** Xúc xắc lộn vài mặt sau khi thả tay, rồi mới hiện kết quả. */
function useTumble() {
  const [pressed, setPressed] = useState(false);
  const [left, setLeft] = useState(0);
  const [faces, setFaces] = useState([1, 6]);
  const shaking = pressed || left > 0;
  useEffect(() => {
    if (!shaking) return;
    const timer = setTimeout(() => {
      setFaces((f) => f.map(() => 1 + Math.floor(Math.random() * 6)));
      if (left > 0) setLeft(left - 1);
      feedback('rattle');
    }, 80);
    return () => clearTimeout(timer);
  });
  return { shaking, tumbling: left > 0, faces, setPressed, tumble: () => setLeft(8) };
}

export function Game() {
  const { match, client, state: bgio, start } = useLocalMatch(CaNgua, 'ovbg.ca-ngua.v3');
  const [settings, setSettings] = useSettings();
  const { autoMove, ...options } = settings;
  const state = bgio && toState(bgio.G, bgio.ctx);
  const version = bgio?._stateID;

  const { horses, moving } = useHorses(state?.horses);
  const { shaking, tumbling, faces, setPressed, tumble } = useTumble();
  const busy = moving || tumbling;
  const [muted, setMutedState] = useState(false);
  useEffect(() => setMutedState(isMuted()), []);
  const winner = state?.winner ?? null;
  useEffect(() => {
    if (winner !== null && !moving) feedback('win');
  }, [winner, moving]);

  // Không có nước thì tự bỏ lượt. Chỉ một nước thì tự đi nếu cài đặt bật, không thì chờ chạm.
  useEffect(() => {
    if (!client || !state || state.dice === null || busy) return;
    const moves = legalMoves(state);
    if (moves.length > 1 || (moves.length === 1 && !autoMove)) return;
    const timer = setTimeout(
      () => (moves.length ? client.moves.moveHorse!(moves[0]!.horse) : client.moves.skip!()),
      moves.length ? 600 : 1100,
    );
    return () => clearTimeout(timer);
    // state được dựng lại mỗi lần render; version mới là thứ đổi khi có nước đi.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client, version, busy, autoMove]);

  if (match === undefined || (match && !bgio)) return null;

  if (!match || !bgio || !client || !state) {
    return (
      <main className="screen">
        <Link href="/" className="back">← Tủ game</Link>
        <h1>Cờ cá ngựa</h1>
        <p>Mấy người chơi?</p>
        <div className="row">
          {([2, 3, 4] as const).map((n) => (
            <button key={n} className="big" onClick={() => start(n, options)}>{n}</button>
          ))}
        </div>
        <SettingsForm settings={settings} onChange={setSettings} />
        <Rules options={options} />
      </main>
    );
  }

  const color = current(state);
  const moves = legalMoves(state);
  const canRoll = state.dice === null && state.winner === null && !busy;
  const shown = shaking ? faces.slice(0, state.options.dice) : state.dice ?? bgio.G.lastDice;
  const status =
    shaking ? 'Đang lắc…'
    : state.winner !== null ? `${NAMES[state.winner]} thắng!`
    : state.dice === null ? `Lượt ${NAMES[color]}: giữ để lắc, thả để đổ`
    : moves.length === 0 ? `${NAMES[color]} không đi được`
    : moves.length === 1 && autoMove ? `${NAMES[color]} đang đi…`
    : `${NAMES[color]}: chạm ngựa để đi`;

  return (
    <main className="screen game">
      <header>
        <Link href="/" className="back">← Tủ game</Link>
        <button className="link" onClick={() => { if (state.winner !== null || confirm('Bỏ ván đang chơi?')) start(null); }}>
          Ván mới
        </button>
        <button className="link" aria-label={muted ? 'Bật tiếng' : 'Tắt tiếng'}
          onClick={() => { setMuted(!muted); setMutedState(!muted); }}>
          {muted ? '🔇' : '🔊'}
        </button>
      </header>
      <Board state={state} horses={horses!} busy={busy}
        onHorse={(h) => { unlockAudio(); client.moves.moveHorse!(h); }} />
      <footer>
        <p className="status" aria-live="polite" style={{ color: COLORS[state.winner ?? color] }}>{status}</p>
        {state.winner === null ? (
          <button className={shaking ? 'die shaking' : 'die'} disabled={!canRoll} style={{ borderColor: COLORS[color] }}
            aria-label={shown ? `Xúc xắc ${shown.join(' và ')}` : 'Đổ xúc xắc'}
            onPointerDown={() => { unlockAudio(); setPressed(true); }}
            onPointerLeave={() => setPressed(false)}
            onPointerCancel={() => setPressed(false)}
            onContextMenu={(e) => e.preventDefault()}
            onClick={() => { unlockAudio(); setPressed(false); tumble(); client.moves.rollDie!(); }}>
            {shown ? shown.map((n, i) => <Face key={i} n={n} size={shown.length > 1 ? 56 : 72} />) : '🎲'}
          </button>
        ) : (
          <button className="big" onClick={() => start(match.numPlayers, match.setupData)}>
            Chơi lại
          </button>
        )}
      </footer>
    </main>
  );
}
