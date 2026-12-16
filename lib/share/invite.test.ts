import assert from 'node:assert/strict';
import { test } from 'node:test';
import { invitePath } from './invite';

const here = { origin: 'https://vi.du', base: '/game' };
const read = (text: string) => invitePath(text, here, ['co-vua']);

test('mã mời của chính web này', () => {
  assert.equal(read('https://vi.du/game/co-vua/?phong=ab12&ghe=1&may=2'), '/co-vua/?phong=ab12&ghe=1&may=2');
});

test('mã mời giữ số máy chơi thay', () => {
  assert.equal(read('https://vi.du/game/co-vua/?phong=ab12&ghe=1&may=2&bot=2'), '/co-vua/?phong=ab12&ghe=1&may=2&bot=2');
  assert.equal(read('https://vi.du/game/co-vua/?phong=ab12&ghe=1&may=2&bot=0'), '/co-vua/?phong=ab12&ghe=1&may=2');
  assert.equal(read('https://vi.du/game/co-vua/?phong=ab12&ghe=1&may=2&bot=-1'), null);
});

test('bỏ qua mã lạ', () => {
  for (const text of [
    'xin chào',
    'https://khac.du/game/co-vua/?phong=ab12&ghe=1&may=2',
    'https://vi.du/khac/co-vua/?phong=ab12&ghe=1&may=2',
    'https://vi.du/game/la/?phong=ab12&ghe=1&may=2',
    'https://vi.du/game/',
    'https://vi.du/game/co-vua/?phong=ab12&ghe=0&may=2',
    'https://vi.du/game/co-vua/?phong=ab12&ghe=2&may=2',
  ]) assert.equal(read(text), null, text);
});
