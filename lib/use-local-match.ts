'use client';
// Dùng chung cho mọi game một máy: tạo client boardgame.io, lưu ván vào localStorage.
import type { Game } from 'boardgame.io';
import { Client } from 'boardgame.io/client';
import { Local } from 'boardgame.io/multiplayer';
import { useCallback, useEffect, useState } from 'react';
import type { Seats } from './turn-game';

interface Match {
  id: string;
  numPlayers: number;
  setupData?: unknown; // tuỳ chọn luật của ván, đưa vào game.setup
}

function createClient<G extends Record<string, unknown>>(game: Game<G>, key: string, match: Match) {
  return Client<G>({
    // Client một máy không nhận setupData nên gắn thẳng vào setup.
    // Một máy giữ mọi ghế và tự che bài trên giao diện, nên không lọc state theo người xem.
    game: { ...game, playerView: undefined, setup: (context) => game.setup!(context, match.setupData) },
    numPlayers: match.numPlayers,
    matchID: match.id,
    playerID: '0',
    multiplayer: Local({ persist: true, storageKey: key }),
    debug: false,
  });
}

/** Một máy chơi chung: máy luôn đóng vai người đang có lượt. */
export function followTurn<G extends Record<string, unknown>>(
  client: ReturnType<typeof createClient<G>>,
  onState: (state: ReturnType<ReturnType<typeof createClient<G>>['getState']>) => void,
) {
  return client.subscribe((s) => {
    onState(s);
    if (!s || client.playerID === s.ctx.currentPlayer) return;
    // Phải đợi: Local master gửi trạng thái mới trước khi lưu nó, đổi người ngay sẽ đọc lại trạng thái cũ.
    setTimeout(() => {
      const now = client.getState()?.ctx.currentPlayer;
      if (now !== undefined && client.playerID !== now) client.updatePlayerID(now);
    });
  });
}

/**
 * Nước đi gọi từ giao diện trên máy chung: máy đóng vai đúng ghế rồi mới đi.
 * Nước `seated` nhận ghế ở tham số đầu; nước khác đi bằng người đang phải đi.
 */
export function seatMoves<G extends Record<string, unknown>>(
  client: ReturnType<typeof createClient<G>>,
  seats?: Seats<G>,
): Record<string, (...args: unknown[]) => void> {
  return Object.fromEntries(Object.keys(client.moves).map((name) => [name, (...args: unknown[]) => {
    const state = client.getState()!;
    const seat = String(seats?.seated?.includes(name) ? args.shift() : seats?.actor?.(state.G) ?? state.ctx.currentPlayer);
    if (client.playerID !== seat) client.updatePlayerID(seat);
    // Đọc client.moves lúc này: nó được tạo lại mỗi lần đổi playerID.
    client.moves[name]!(...args);
  }]));
}

export function useLocalMatch<G extends Record<string, unknown>>(game: Game<G>, key: string) {
  // undefined: chưa đọc localStorage; null: chưa có ván.
  const [match, setMatch] = useState<Match | null | undefined>(undefined);
  const [client, setClient] = useState<ReturnType<typeof createClient<G>> | null>(null);
  const [state, setState] = useState<ReturnType<ReturnType<typeof createClient<G>>['getState']>>(null);

  useEffect(() => {
    try {
      setMatch(JSON.parse(localStorage.getItem(key) ?? 'null'));
    } catch {
      setMatch(null);
    }
  }, [key]);

  useEffect(() => {
    if (!match) return;
    const c = createClient(game, key, match);
    const unsubscribe = followTurn(c, setState);
    c.start();
    setClient(c);
    return () => {
      unsubscribe();
      c.stop();
      setClient(null);
      setState(null);
    };
  }, [game, key, match]);

  const start = useCallback(
    (numPlayers: number | null, setupData?: unknown) => {
      // Mỗi lần chỉ giữ một ván, xoá dữ liệu ván trước.
      for (const part of ['state', 'initial', 'metadata', 'log']) localStorage.removeItem(`${key}_${part}`);
      const next = numPlayers === null ? null : { id: String(Date.now()), numPlayers, setupData };
      if (next) localStorage.setItem(key, JSON.stringify(next));
      else localStorage.removeItem(key);
      setMatch(next);
    },
    [key],
  );

  return { match, client, state, start };
}
