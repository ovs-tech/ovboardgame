import assert from 'node:assert/strict';
import test from 'node:test';
import { cleanLinks, DEFAULT_LINKS, linkParam } from './links.ts';

test('chỉ nhận địa chỉ https hợp lệ từ cấu hình từ xa', () => {
  assert.deepEqual(cleanLinks({ discord: ' https://discord.gg/abc ', itch: 'http://x.io', kofi: 'javascript:alert(1)' }), { discord: 'https://discord.gg/abc' });
  assert.deepEqual(cleanLinks({ discord: '', itch: 5, kofi: 'không phải link' }), {});
  assert.deepEqual(cleanLinks(null), {});
  assert.deepEqual(cleanLinks({ other: 'https://x.io' }), {});
});

test('tên tham số Remote Config', () => {
  assert.deepEqual(Object.keys(DEFAULT_LINKS).map((n) => linkParam(n as 'itch')), ['link_discord', 'link_itch', 'link_kofi']);
});
