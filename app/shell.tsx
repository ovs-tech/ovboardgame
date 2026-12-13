'use client';
// Khung chung của các game: chọn số người, thanh trên cùng, ván mới, tắt tiếng.
import type { Game } from 'boardgame.io';
import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { isMuted, setMuted, unlockAudio } from '../lib/feedback';
import { botSeat } from '../lib/bot';
import type { Base } from '../lib/turn-game';
import { useLocalMatch } from '../lib/use-local-match';
import { BotPicker, botsOf } from './bot';

export type Moves = Record<string, (...args: unknown[]) => void>;

export function Shell<S extends Base & Record<string, unknown>>({ game, title, players = [2, 3, 4], bots: hasBots = true, rules, children }: {
  game: Game<S>;
  title: string;
  players?: number[];
  bots?: boolean; // false: game không có máy chơi thay
  rules: string[];
  children: (state: S, moves: Moves, rematch: () => void, isBot: (seat: number) => boolean) => ReactNode;
}) {
  const { match, client, state: bgio, start } = useLocalMatch(game, `ovbg.${game.name}.v1`);
  const [muted, setMutedState] = useState(false);
  useEffect(() => setMutedState(isMuted()), []);
  const [bots, setBots] = useState(0);

  if (match === undefined || (match && !bgio)) return null;

  const ruleList = (
    <details>
      <summary>Luật đang dùng</summary>
      <ul>{rules.map((r) => <li key={r}>{r}</li>)}</ul>
    </details>
  );

  if (!match || !bgio || !client) {
    return (
      <main className="screen">
        <Link href="/" className="back">← Tủ game</Link>
        <h1>{title}</h1>
        {hasBots && <BotPicker max={Math.max(...players)} value={bots} onChange={setBots} />}
        {players.length > 1 && <p>Mấy người chơi?</p>}
        <div className="row choices">
          {players.map((n) => (
            <button key={n} className="big" onClick={() => { unlockAudio(); start(n, { bots }); }}>
              {players.length > 1 ? n : 'Bắt đầu'}
            </button>
          ))}
        </div>
        {ruleList}
      </main>
    );
  }

  const state = bgio.G;
  const isBot = (seat: number) => botSeat(seat, match.numPlayers, botsOf(match));
  return (
    <main className="screen game" onPointerDown={unlockAudio}>
      <header>
        <Link href="/" className="back">← Tủ game</Link>
        <button className="link" onClick={() => { if (state.over || confirm('Bỏ ván đang chơi?')) start(null); }}>
          Ván mới
        </button>
        <button className="link" aria-label={muted ? 'Bật tiếng' : 'Tắt tiếng'}
          onClick={() => { setMuted(!muted); setMutedState(!muted); }}>
          {muted ? '🔇' : '🔊'}
        </button>
      </header>
      {children(state, client.moves as Moves, () => start(match.numPlayers, match.setupData), isBot)}
    </main>
  );
}
