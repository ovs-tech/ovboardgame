import assert from 'node:assert/strict';
import test from 'node:test';
import { applyIceServers, applyPeerServer, DEFAULT_ICE_SERVERS, DEFAULT_PEER_SERVER, parseIceServers, parsePeerServer, peerServer, waitForPeerServer } from './peer-server.ts';

const own = { host: 'ov-peerjs-server.onrender.com', port: 443, path: '/peerjs', secure: true };
const def = { ...own, config: { iceServers: DEFAULT_ICE_SERVERS, sdpSemantics: 'unified-plan' } };

test('đọc địa chỉ máy chủ bắt tay', () => {
  assert.deepEqual(parsePeerServer(DEFAULT_PEER_SERVER), own);
  assert.deepEqual(parsePeerServer(' https://x.io:9000/myapp '), { host: 'x.io', port: 9000, path: '/myapp', secure: true });
  for (const bad of ['', 'http://x.io', 'x.io', 5, null]) assert.equal(parsePeerServer(bad), null);
});

test('giá trị từ xa trống hoặc sai thì về mặc định', async () => {
  applyPeerServer('https://x.io');
  assert.equal((await peerServer()).host, 'x.io');
  applyPeerServer('');
  assert.deepEqual(await peerServer(), def);
});

test('đợi cấu hình từ xa, quá hạn thì thôi', async () => {
  waitForPeerServer(new Promise<void>((done) => setTimeout(() => { applyPeerServer('https://late.io'); done(); }, 10)));
  assert.equal((await peerServer()).host, 'late.io');
  applyPeerServer('');
  waitForPeerServer(new Promise(() => {}));
  assert.deepEqual(await peerServer(10), def);
});

test('đọc danh sách STUN/TURN', () => {
  const turn = [{ urls: ['turn:t.io:3478?transport=udp', 'turns:t.io:5349'], username: 'u', credential: 'c' }];
  assert.deepEqual(parseIceServers(JSON.stringify(turn)), turn);
  assert.deepEqual(parseIceServers('[{"urls":"stun:s.io"}]'), [{ urls: 'stun:s.io' }]);
  const bad = ['', 'x', '{}', '[]', '[null]', '[{"urls":[]}]', '[{"urls":"https://s.io"}]', '[{"urls":"stun:"}]',
    '[{"urls":"turn:t.io"}]', '[{"urls":"stun:s.io"},{"urls":"turn:t.io","username":"u"}]', 5, null];
  for (const raw of bad) assert.equal(parseIceServers(raw), null, String(raw));
});

test('STUN/TURN từ xa trống hoặc sai thì về mặc định', async () => {
  applyIceServers('[{"urls":"stun:s.io"}]');
  assert.deepEqual((await peerServer()).config.iceServers, [{ urls: 'stun:s.io' }]);
  applyIceServers('');
  assert.deepEqual((await peerServer()).config.iceServers, DEFAULT_ICE_SERVERS);
});
