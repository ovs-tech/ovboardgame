'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { botSeat } from '../../lib/bot';
import { bot } from '../../lib/ca-ngua/bot';
import { stepToward } from '../../lib/ca-ngua/anim';
import { CaNgua, toState } from '../../lib/ca-ngua/game';
import { current, legalMoves } from '../../lib/ca-ngua/rules';
import { feedback, isMuted, setMuted, unlockAudio } from '../../lib/feedback';
import { useLocalMatch } from '../../lib/use-local-match';
import { BotPicker, botsOf, useBot } from '../bot';
import { DiceCup, useThrow } from '../dice';
import { Table } from '../table';
import { Board, COLORS, NAMES } from './board';
import { Rules, SettingsForm, useSettings } from './settings';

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
  /** Người chơi tự đặt ngựa thì không diễn lại quãng đường. */
  const place = (color: number, horse: number, to: number) =>
    setShown((all) => all?.map((h, c) => h.map((p, i) => (c === color && i === horse ? to : p))));
  return { horses: shown ?? target, moving: step !== null, place };
}

export function Game() {
  const { match, client, state: bgio, start } = useLocalMatch(CaNgua, 'ovbg.ca-ngua.v3');
  const [settings, setSettings] = useSettings();
  const { autoMove, ...options } = settings;
  const state = bgio && toState(bgio.G, bgio.ctx);
  const version = bgio?._stateID;

  const { horses, moving, place } = useHorses(state?.horses);
  const { spin, rolling, throwDice } = useThrow();
  const faces = useRef<number[][]>([]); // mỗi người giữ mặt xúc xắc của mình
  const busy = moving || rolling;
  const [bots, setBots] = useState(0);
  const isBot = (seat: number) => !!match && botSeat(seat, match.numPlayers, botsOf(match));
  const botTurn = !!state && state.winner === null && isBot(state.turn);
  // Máy đổ và chọn ngựa; không có nước nào thì phần tự bỏ lượt bên dưới lo.
  useBot(botTurn && !busy, () => {
    if (!client || !state) return;
    if (state.dice === null) return throwDice(() => client.moves.rollDie!());
    const horse = bot(state);
    if (horse !== null) client.moves.moveHorse!(horse);
  }, version);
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
    if (moves.length > 1 || (moves.length === 1 && (!autoMove || botTurn))) return;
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
        <BotPicker max={4} value={bots} onChange={setBots} />
        <p>Mấy người chơi?</p>
        <div className="row">
          {([2, 3, 4] as const).map((n) => (
            <button key={n} className="big" onClick={() => start(n, { ...options, bots })}>{n}</button>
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
  const last = state.dice ?? bgio.G.lastDice;
  // Sau khi đi, lượt đã đổi nên chỉ ghi mặt xúc xắc khi lượt còn đang cầm nó.
  if (state.dice) faces.current[color] = state.dice;
  else if (rolling && last) faces.current[color] = last;
  const status =
    rolling ? 'Đang đổ…'
    : state.dice === null ? 'Giữ để lắc, thả để đổ'
    : moves.length === 0 ? 'Không đi được'
    : moves.length === 1 && autoMove ? 'Đang đi…'
    : 'Kéo ngựa tới ô của nó';

  // Chỗ ngồi của mỗi màu trùng góc chuồng trên bàn.
  const corners = ['tl', 'tr', 'br', 'bl'] as const;
  const winnerSeat = state.winner === null ? -1 : state.players.indexOf(state.winner);
  const endAt = winnerSeat < 0 || isBot(winnerSeat) ? 0 : winnerSeat;
  const seats = state.players.map((c, seat) => {
    const mine = c === color && state.winner === null;
    return {
      at: corners[c],
      color: COLORS[c],
      active: mine,
      content: (
        <>
          <p className="name">{NAMES[c]}{isBot(seat) && ' (máy)'}</p>
          <DiceCup values={faces.current[c] ?? Array<number>(state.options.dice).fill(c + 1)} spin={mine ? spin : 0}
            enabled={mine && canRoll && !botTurn} onThrow={() => throwDice(() => client.moves.rollDie!())} />
          {mine && <p className="hint" aria-live="polite">{botTurn ? 'Máy đang đi…' : status}</p>}
          {state.winner !== null && seat === endAt && (
            <button className="big small" onClick={() => start(match.numPlayers, match.setupData)}>{NAMES[state.winner]} thắng! Chơi lại</button>
          )}
        </>
      ),
    };
  });

  return (
    <main className="screen game" onPointerDown={unlockAudio}>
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
      <Table seats={seats}>
        <Board state={state} horses={horses!} busy={busy || botTurn}
          onMove={(h, to) => { place(color, h, to); client.moves.moveHorse!(h); }} />
      </Table>
    </main>
  );
}
