import assert from 'node:assert/strict';
import test from 'node:test';
import { GAMES } from '../../app/games.ts';
import { gesturesOf, GESTURES, modeOf } from './controls.ts';
import { introShown } from './controls.ts';

test('mọi hộp trên kệ đều khai báo thao tác', () => {
  assert.deepEqual(Object.keys(GESTURES).sort(), GAMES.map((g) => g.slug).sort());
});

test('kiểu chơi theo game, số người và chỗ ngồi', () => {
  assert.equal(modeOf('caro', { humans: 2 }), 'middle');
  assert.equal(modeOf('caro', { humans: 1 }), 'solo');
  assert.equal(modeOf('noi-gian', { humans: 6 }), 'pass');
  assert.equal(modeOf('ma-soi', { humans: 8 }), 'host');
  assert.equal(modeOf('ma-soi', { room: true }), 'rooms');
  assert.equal(modeOf('ca-ngua', { humans: 4, layout: 'sides' }), 'sides');
  assert.equal(modeOf('ca-ngua', { humans: 1, layout: 'table' }), 'solo');
  assert.equal(modeOf('ca-ngua', { humans: 1, layout: 'remote' }), 'remote');
});

test('thao tác đổi theo kiểu chơi', () => {
  assert.deepEqual(gesturesOf('ca-ngua', 'remote'), ['keys']);
  assert.deepEqual(gesturesOf('mam-com', 'rooms'), ['tap']);
  assert.deepEqual(gesturesOf('mat-danh', 'rooms'), ['tap']);
  assert.deepEqual(gesturesOf('mau-binh', 'rooms'), ['peek', 'tap']);
});

test('ẩn hướng dẫn: lựa chọn của game đè lên cài đặt chung', () => {
  assert.equal(introShown(null, null), true);
  assert.equal(introShown(null, '0'), false);
  assert.equal(introShown('0', null), false);
  assert.equal(introShown('1', '0'), true);
});
