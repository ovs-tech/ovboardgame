'use client';
// Khung chung của các game: mặt sau hộp để chọn số người, rồi tới bàn chơi.
import { useMemo, type ReactNode } from 'react';
import { botSeat } from '../lib/bot';
import type { Base, TurnGame } from '../lib/turn-game';
import { seatMoves, useLocalMatch } from '../lib/use-local-match';
import { botsOf, TurnBanner } from './bot';
import { BoxBack, Frame } from './box';
import { RoomScreen, useRoom } from './net';
import { gameInfo } from './games';
import { addPlay, saveRecords } from '../lib/share/records';
import { useFinish } from './report';

export type Moves = Record<string, (...args: unknown[]) => void>;

export function Shell<S extends Base & Record<string, unknown>>({ game, players = [2, 3, 4], rules, extra, rooms, children }: {
  game: TurnGame<S>;
  players?: number[];
  rules: string[];
  /** Thêm vào mặt sau hộp, ví dụ nút chơi nhiều máy. */
  extra?: (humans: number, players: number) => ReactNode;
  /** Cho chơi mỗi người một máy; game phải khai báo `view`. */
  rooms?: boolean;
  /** `seat`: null khi chơi một máy, trong phòng là ghế của máy này. */
  children: (state: S, moves: Moves, rematch: () => void, isBot: (seat: number) => boolean, seat: number | null) => ReactNode;
}) {
  const { room, open, leave } = useRoom(game.name!);
  const { match, client, state: bgio, start } = useLocalMatch(game, `ovbg.${game.name}.v${game.turn?.activePlayers ? 2 : 1}`);
  // Giữ nguyên đối tượng giữa các lần vẽ: có game đặt hẹn giờ theo `moves`.
  const moves = useMemo(() => client && seatMoves(client, game.seats), [client, game]);
  const info = gameInfo(game.name!);
  useFinish(bgio ? !!bgio.G.over : undefined, () => saveRecords((r) => addPlay(r, game.name!)));

  if (rooms && room === undefined) return null;
  if (rooms && room) {
    return (
      <RoomScreen game={game} room={room} leave={leave} guests={Array.from({ length: room.devices - 1 }, (_, i) => `Người ${i + 2}`)}>
        {(state, sent) => children(state, sent, () => sent.redeal!(), () => false, room.seat)}
      </RoomScreen>
    );
  }
  if (match === undefined || (match && !bgio)) return null;

  if (!match || !bgio || !moves) {
    return (
      <BoxBack info={info} players={players} how={rules}
        mode={(humans, count) => <><p className="mode">Kiểu chơi: {humans === 1 ? 'một mình' : 'đặt giữa bàn'}</p>{extra?.(humans, count)}{rooms && humans === count && (
          <button className="link" onClick={() => open(count)}>Chơi nhiều máy: {count} người, mỗi người một máy</button>
        )}</>}
        onOpen={({ players: n, bots }) => start(n, { bots })} />
    );
  }

  const state = bgio.G;
  const isBot = (seat: number) => botSeat(seat, match.numPlayers, botsOf(match));
  return (
    <Frame title={info.name} how={rules} over={!!state.over} onNew={() => start(null)}>
      {botsOf(match) > 0 && !state.over && <TurnBanner text={`Lượt Người ${state.turn + 1}${isBot(state.turn) ? ' (máy)' : ''}`} />}
      {children(state, moves, () => start(match.numPlayers, match.setupData), isBot, null)}
    </Frame>
  );
}
