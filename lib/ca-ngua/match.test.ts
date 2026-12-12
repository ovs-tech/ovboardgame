import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Client } from 'boardgame.io/client';
import { Local } from 'boardgame.io/multiplayer';
import { followTurn } from '../use-local-match.ts';
import { CaNgua } from './game.ts';
import { legalMoves } from './rules.ts';
import { toState } from './game.ts';

const sleep = () => new Promise((r) => setTimeout(r, 20));

test('chơi một máy: chuyển lượt rồi người sau đi tiếp được', async () => {
  const client = Client({ game: { ...CaNgua, seed: 'x' }, numPlayers: 2, playerID: '0', multiplayer: Local(), debug: false });
  let ui: any;
  followTurn(client, (s) => { ui = s; });
  client.start();
  const players = new Set<string>();
  for (let i = 0; i < 12; i++) {
    await sleep();
    const before = ui._stateID;
    const moves = legalMoves(toState(ui.G, ui.ctx));
    if (ui.G.dice === null) client.moves.rollDie!();
    else if (moves.length) client.moves.moveHorse!(moves[0]!.horse);
    else client.moves.skip!();
    await sleep();
    assert.ok(ui._stateID > before, `kẹt ở bước ${i}`);
    players.add(ui.ctx.currentPlayer);
  }
  assert.equal(players.size, 2);
  client.stop();
});
