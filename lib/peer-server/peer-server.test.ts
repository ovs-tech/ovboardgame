import assert from 'node:assert/strict';
import test from 'node:test';
import { applyPeerServer, DEFAULT_PEER_SERVER, parsePeerServer, peerServer, waitForPeerServer } from './peer-server.ts';

const own = { host: 'ov-peerjs-server.onrender.com', port: 443, path: '/peerjs', secure: true };

test('đọc địa chỉ máy chủ bắt tay', () => {
  assert.deepEqual(parsePeerServer(DEFAULT_PEER_SERVER), own);
  assert.deepEqual(parsePeerServer(' https://x.io:9000/myapp '), { host: 'x.io', port: 9000, path: '/myapp', secure: true });
  for (const bad of ['', 'http://x.io', 'x.io', 5, null]) assert.equal(parsePeerServer(bad), null);
});

test('giá trị từ xa trống hoặc sai thì về mặc định', async () => {
  applyPeerServer('https://x.io');
  assert.equal((await peerServer()).host, 'x.io');
  applyPeerServer('');
  assert.deepEqual(await peerServer(), own);
});

test('đợi cấu hình từ xa, quá hạn thì thôi', async () => {
  waitForPeerServer(new Promise<void>((done) => setTimeout(() => { applyPeerServer('https://late.io'); done(); }, 10)));
  assert.equal((await peerServer()).host, 'late.io');
  applyPeerServer('');
  waitForPeerServer(new Promise(() => {}));
  assert.deepEqual(await peerServer(10), own);
});
