'use client';
// Khung chung của các game: mặt sau hộp để chọn số người, rồi tới bàn chơi.
import { useMemo, type ReactNode } from 'react';
import { botSeat } from '../lib/bot';
import type { Base, TurnGame } from '../lib/turn-game';
import { seatMoves, useLocalMatch } from '../lib/use-local-match';
import { botsOf, TurnBanner } from './bot';
import { BoxBack, Frame } from './box';
import { gameInfo } from './games';
import { addPlay, saveRecords } from '../lib/share/records';
import { useFinish } from './report';

export type Moves = Record<string, (...args: unknown[]) => void>;

export function Shell<S extends Base & Record<string, unknown>>({ game, players = [2, 3, 4], rules, extra, children }: {
  game: TurnGame<S>;
  players?: number[];
  rules: string[];
  /** Thêm vào mặt sau hộp, ví dụ nút chơi nhiều máy. */
  extra?: (humans: number, players: number) => ReactNode;
  children: (state: S, moves: Moves, rematch: () => void, isBot: (seat: number) => boolean) => ReactNode;
}) {
  const { match, client, state: bgio, start } = useLocalMatch(game, `ovbg.${game.name}.v${game.seats ? 2 : 1}`);
  // Giữ nguyên đối tượng giữa các lần vẽ: có game đặt hẹn giờ theo `moves`.
  const moves = useMemo(() => client && seatMoves(client, game.seats), [client, game]);
  const info = gameInfo(game.name!);
  useFinish(bgio ? !!bgio.G.over : undefined, () => saveRecords((r) => addPlay(r, game.name!)));

  if (match === undefined || (match && !bgio)) return null;

  if (!match || !bgio || !moves) {
    return (
      <BoxBack info={info} players={players} how={rules}
        mode={(humans, count) => <><p className="mode">Kiểu chơi: {humans === 1 ? 'một mình' : 'đặt giữa bàn'}</p>{extra?.(humans, count)}</>}
        onOpen={({ players: n, bots }) => start(n, { bots })} />
    );
  }

  const state = bgio.G;
  const isBot = (seat: number) => botSeat(seat, match.numPlayers, botsOf(match));
  return (
    <Frame title={info.name} how={rules} over={!!state.over} onNew={() => start(null)}>
      {botsOf(match) > 0 && !state.over && <TurnBanner text={`Lượt Người ${state.turn + 1}${isBot(state.turn) ? ' (máy)' : ''}`} />}
      {children(state, moves, () => start(match.numPlayers, match.setupData), isBot)}
    </Frame>
  );
}
