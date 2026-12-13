'use client';
// Khung chung của các game: mặt sau hộp để chọn số người, rồi tới bàn chơi.
import type { Game } from 'boardgame.io';
import type { ReactNode } from 'react';
import { botSeat } from '../lib/bot';
import type { Base } from '../lib/turn-game';
import { useLocalMatch } from '../lib/use-local-match';
import { botsOf, TurnBanner } from './bot';
import { BoxBack, Frame } from './box';
import { gameInfo } from './games';
import { addPlay, saveRecords } from '../lib/share/records';
import { useFinish } from './report';

export type Moves = Record<string, (...args: unknown[]) => void>;

export function Shell<S extends Base & Record<string, unknown>>({ game, players = [2, 3, 4], rules, children }: {
  game: Game<S>;
  players?: number[];
  rules: string[];
  children: (state: S, moves: Moves, rematch: () => void, isBot: (seat: number) => boolean) => ReactNode;
}) {
  const { match, client, state: bgio, start } = useLocalMatch(game, `ovbg.${game.name}.v1`);
  const info = gameInfo(game.name!);
  useFinish(bgio ? !!bgio.G.over : undefined, () => saveRecords((r) => addPlay(r, game.name!)));

  if (match === undefined || (match && !bgio)) return null;

  if (!match || !bgio || !client) {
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
      {botsOf(match) > 0 && !state.over && <TurnBanner text={`Lượt Người ${state.turn + 1}${isBot(state.turn) ? ' (máy)' : ''}`} />}
      {children(state, client.moves as Moves, () => start(match.numPlayers, match.setupData), isBot)}
    </Frame>
  );
}
