'use client';
// Khung chung của các game: mặt sau hộp để chọn số người, rồi tới bàn chơi.
import { who } from '../lib/names';
import { useMemo, useState, type ReactNode } from 'react';
import { botSeat } from '../lib/bot';
import { modeOf } from '../lib/controls/controls';
import type { Base, TurnGame } from '../lib/turn-game';
import { localGame } from '../lib/i18n';
import { useLang, useT } from '../lib/i18n/react';
import { seatMoves, useLocalMatch } from '../lib/use-local-match';
import { useSeatNames } from '../lib/use-seat-names';
import { botsOf, TurnBanner } from './bot';
import { BoxBack, Frame } from './box';
import { namesItem, NamesDialog } from './names-menu';
import { RoomScreen, useRoom } from './net';
import { gameInfo, saveKey } from './games';
import { addPlay, saveRecords } from '../lib/share/records';
import { useFinish } from './report';
import { reportOf } from './game-report';
import { LuotContext } from './session-report';
import { addRound, clearRounds, roundOf } from '../lib/result/session';
import { SeatFx } from './seat-fx';
import { Lone } from './table';

export type Moves = Record<string, (...args: unknown[]) => void>;

export function Shell<S extends Base & Record<string, unknown>>({ game, players = [2, 3, 4], rules, onRoom, roomBots, roomLabel, rooms, teams, children }: {
  game: TurnGame<S>;
  players?: number[];
  rules: string[];
  /** Game tự mở phòng (ma sói, mật danh) thay cho `rooms`. */
  onRoom?: (players: number, bots: number) => void;
  /** Game tự mở phòng vẫn cho máy chơi thay (mật danh). */
  roomBots?: boolean;
  roomLabel?: string;
  /** Cho chơi mỗi người một máy; game phải khai báo `view`. */
  rooms?: boolean;
  /** Chơi theo đội, ghế không phải một người (mật danh): không đặt tên từng ghế. */
  teams?: boolean;
  /** `seat`: null khi chơi một máy, trong phòng là ghế của máy này. */
  children: (state: S, moves: Moves, rematch: () => void, isBot: (seat: number) => boolean, seat: number | null, bots: number) => ReactNode;
}) {
  const { room, open, leave } = useRoom(game.name!);
  const { match, client, state: bgio, start } = useLocalMatch(game, saveKey(game.name!));
  // Giữ nguyên đối tượng giữa các lần vẽ: có game đặt hẹn giờ theo `moves`.
  const moves = useMemo(() => client && seatMoves(client, game.seats), [client, game]);
  const seatNames = useSeatNames(saveKey(game.name!), room || teams ? null : match);
  const [naming, setNaming] = useState(false);
  const info = gameInfo(game.name!);
  const t = useT();
  const local = localGame(useLang(), info);
  useFinish(bgio ? !!bgio.G.over : undefined, () => {
    saveRecords((r) => addPlay(r, game.name!));
    const round = roundOf(game.name!, bgio!.G, match!.numPlayers);
    if (round) addRound(game.name!, '', round);
  });

  if (rooms && room === undefined) return null;
  if (rooms && room) {
    return (
      <RoomScreen game={game} rules={rules} room={room} leave={leave} guests={Array.from({ length: room.devices - 1 }, (_, i) => t('person', { n: i + 2 }))}>
        {(state, sent, _meta, isBot) => <><SeatFx state={state} />{children(state, sent, () => sent.redeal!(), isBot, room.seat, room.bots)}</>}
      </RoomScreen>
    );
  }
  if (match === undefined || (match && !bgio)) return null;

  if (!match || !bgio || !moves) {
    return (
      <BoxBack info={info} players={players} how={rules}
        onRoom={onRoom ?? (rooms ? (n, bots) => open(n - bots, bots) : undefined)} roomBots={roomBots ?? (rooms && !onRoom)} roomLabel={roomLabel}
        onOpen={({ players: n, bots }) => { clearRounds(info.slug, ''); start(n, { bots }); }} />
    );
  }

  const state = bgio.G;
  const isBot = (seat: number) => botSeat(seat, match.numPlayers, botsOf(match));
  // Game bài chia ván mới mà vẫn giữ điểm (`again`); còn lại là mở ván mới.
  const rematch = () => (moves.again ? moves.again() : start(match.numPlayers, match.setupData));
  return (
    <LuotContext.Provider value={{ slug: info.slug, table: '', title: local.name }}>
    <Frame slug={info.slug} title={local.name} how={rules} over={!!state.over} report={reportOf(info.slug, state, match.numPlayers, rematch)} onNew={() => start(null)}
      controls={{ slug: info.slug, mode: modeOf(info.slug, { humans: match.numPlayers - botsOf(match) }) }}
      items={teams ? undefined : (close) => namesItem(t('names.item'), () => { close(); setNaming(true); })}>
      {botsOf(match) > 0 && !state.over && <TurnBanner text={`${t('game.turn', { who: who(state.turn) })}${isBot(state.turn) ? t('game.bot') : ''}`} />}
      <SeatFx state={state} />
      <Lone.Provider value={match.numPlayers - botsOf(match) === 1 ? isBot : null}>
        {children(state, moves, () => start(match.numPlayers, match.setupData), isBot, null, botsOf(match))}
      </Lone.Provider>
    </Frame>
    </LuotContext.Provider>
  );
}
