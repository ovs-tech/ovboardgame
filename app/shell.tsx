'use client';
// Khung chung của các game: mặt sau hộp để chọn số người, rồi tới bàn chơi.
import { useMemo, type ReactNode } from 'react';
import { botSeat } from '../lib/bot';
import type { Base, TurnGame } from '../lib/turn-game';
import { seatMoves, useLocalMatch } from '../lib/use-local-match';
import { botsOf } from './bot';
import { BoxBack, Frame } from './box';
import { gameInfo } from './games';

export type Moves = Record<string, (...args: unknown[]) => void>;

export function Shell<S extends Base & Record<string, unknown>>({ game, players = [2, 3, 4], rules, children }: {
  game: TurnGame<S>;
  players?: number[];
  rules: string[];
  children: (state: S, moves: Moves, rematch: () => void, isBot: (seat: number) => boolean) => ReactNode;
}) {
  const { match, client, state: bgio, start } = useLocalMatch(game, `ovbg.${game.name}.v${game.seats ? 2 : 1}`);
  // Giữ nguyên đối tượng giữa các lần vẽ: có game đặt hẹn giờ theo `moves`.
  const moves = useMemo(() => client && seatMoves(client, game.seats), [client, game]);
  const info = gameInfo(game.name!);

  if (match === undefined || (match && !bgio)) return null;

  if (!match || !bgio || !moves) {
    return (
      <BoxBack info={info} players={players} how={rules}
        mode={(humans) => <p className="mode">Kiểu chơi: {humans === 1 ? 'một mình' : 'đặt giữa bàn'}</p>}
        onOpen={({ players: n, bots }) => start(n, { bots })} />
    );
  }

  const state = bgio.G;
  const isBot = (seat: number) => botSeat(seat, match.numPlayers, botsOf(match));
  return (
    <Frame title={info.name} how={rules} over={!!state.over} onNew={() => start(null)}>
      {children(state, moves, () => start(match.numPlayers, match.setupData), isBot)}
    </Frame>
  );
}
