'use client';
// Dùng chung cho mọi game một máy: tạo client boardgame.io, lưu ván vào localStorage.
import type { Game } from 'boardgame.io';
import { Client } from 'boardgame.io/client';
import { Local } from 'boardgame.io/multiplayer';
import { useCallback, useEffect, useState } from 'react';

interface Match {
  id: string;
  numPlayers: number;
  setupData?: unknown; // tuỳ chọn luật của ván, đưa vào game.setup
}

function createClient<G extends Record<string, unknown>>(game: Game<G>, key: string, match: Match) {
  return Client<G>({
    // Client một máy không nhận setupData nên gắn thẳng vào setup.
    game: { ...game, setup: (context) => game.setup!(context, match.setupData) },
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
