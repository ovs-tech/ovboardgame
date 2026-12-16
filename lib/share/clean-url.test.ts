import assert from 'node:assert/strict';
import test from 'node:test';
import { cleanUrl } from './clean-url';

test('cắt mã phòng và luật nhà khỏi địa chỉ', () => {
  assert.equal(cleanUrl('https://a.test/ovbg/phom/?phong=abc&ghe=1&may=3#x'), 'https://a.test/ovbg/phom/');
  assert.equal(cleanUrl('/ca-ngua/?luat=1', 'https://a.test/'), 'https://a.test/ca-ngua/');
  assert.equal(cleanUrl(''), '');
});
