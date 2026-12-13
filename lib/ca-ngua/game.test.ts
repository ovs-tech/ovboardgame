import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Client } from 'boardgame.io/client';
import { CaNgua, toState } from './game.ts';
import { DEFAULTS, legalMoves } from './rules.ts';

for (const numPlayers of [2, 3, 4]) {
  test(`boardgame.io: ván ${numPlayers} người chơi tới khi có người thắng`, () => {
    const client = Client({ game: { ...CaNgua, seed: `s${numPlayers}` }, numPlayers, debug: false });
    client.start();
    let turns = new Set<string>();
    for (let i = 0; !client.getState()!.ctx.gameover; i++) {
      assert.ok(i < 20000, 'ván bị kẹt');
      client.moves.rollDie!();
      const before = client.getState()!;
      const [die] = before.G.dice!;
      const moves = legalMoves(toState(before.G, before.ctx));
      if (moves.length) client.moves.moveHorse!(moves[0]!.horse);
      else client.moves.skip!();
      const after = client.getState()!;
      assert.equal(after.G.dice, null);
      if (!after.ctx.gameover) {
        // Đổ 1/6 giữ lượt, còn lại chuyển người.
        assert.equal(after.ctx.currentPlayer === before.ctx.currentPlayer, die === 1 || die === 6);
      }
      turns.add(after.ctx.currentPlayer);
    }
    assert.equal(turns.size, numPlayers);
  });
}

test('chơi một mình: đi lại trả ngựa, xúc xắc và lượt', () => {
  const setup = (context: Parameters<NonNullable<typeof CaNgua.setup>>[0]) =>
    CaNgua.setup!(context, { ...DEFAULTS, bots: 1 });
  const client = Client({ game: { ...CaNgua, setup, seed: 'u' }, numPlayers: 2, debug: false });
  client.start();
  for (let i = 0; i < 200; i++) {
    client.moves.rollDie!();
    const before = client.getState()!;
    const moves = legalMoves(toState(before.G, before.ctx));
    if (!moves.length) { client.moves.skip!(); continue; }
    client.moves.moveHorse!(moves[0]!.horse);
    if (before.ctx.currentPlayer !== '0') continue;
    client.moves.undo!();
    const after = client.getState()!;
    assert.deepEqual(after.G.horses, before.G.horses);
    assert.deepEqual(after.G.dice, before.G.dice);
    assert.equal(after.ctx.currentPlayer, '0');
    assert.equal(after.G.undo, null);
    return;
  }
  assert.fail('người chơi không đi được nước nào');
});
