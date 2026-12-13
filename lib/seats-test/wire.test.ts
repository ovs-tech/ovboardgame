import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { CoVua } from '../co-vua/game';
import { netGame, wire } from '../net-match';

const require = createRequire(import.meta.url);
const { P2PHost } = require('@boardgame.io/p2p/dist/host.js');
const { pack } = require('peerjs-js-binarypack'); // PeerJS đóng gói bằng thư viện này trước khi gửi

test('sau nước bị từ chối, gói gửi cho máy khách vẫn đóng được', async () => {
  const host = new P2PHost({ game: netGame(CoVua), numPlayers: 2, matchID: 'm' });
  const sent: { type: string }[] = [];
  host.registerClient({ metadata: { playerID: '1' }, send: (data: { type: string }) => sent.push(data) });
  const act = (type: string, args: unknown[]) => host.processAction({ type: 'update', args: [
    { type: 'MAKE_MOVE', payload: { type, args, playerID: '0' } }, host.db.fetch('m', { state: true }).state._stateID, 'm', '0',
  ] });
  await act('redeal', []);
  await act('redeal', []); // máy chủ phòng lỡ chia hai lần: nước thứ hai bị từ chối
  await host.processAction({ type: 'sync', args: ['m', '1', undefined, 2] }); // máy khách vào sau đó

  assert.equal(sent.at(-1)!.type, 'sync');
  for (const data of sent) await pack(wire(data));
});
