import assert from 'node:assert/strict';
import test from 'node:test';
import { deviceOf, shortcutOf, stepsOf } from './net-perm.ts';

const WIN = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Safari/537.36';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const IPAD = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/143.0 Mobile/15E148 Safari/604.1';
const FOX = 'Mozilla/5.0 (Android 15; Mobile; rv:153.0) Gecko/153.0 Firefox/153.0';

test('nhận ra trình duyệt và hệ máy', () => {
  assert.deepEqual(deviceOf(WIN), { browser: 'chrome', os: 'desktop' });
  assert.deepEqual(deviceOf(WIN + ' Edg/143.0'), { browser: 'edge', os: 'desktop' });
  assert.deepEqual(deviceOf(IPHONE, 5), { browser: 'safari', os: 'ios' });
  assert.deepEqual(deviceOf(IPAD, 5), { browser: 'chrome', os: 'ios' });
  assert.deepEqual(deviceOf(FOX), { browser: 'firefox', os: 'android' });
});

test('hướng dẫn và địa chỉ cài đặt theo máy', () => {
  assert.equal(stepsOf(deviceOf(IPHONE, 5))[0]!.art, 'wifi');
  assert.equal(stepsOf(deviceOf(IPAD, 5)).at(-1)!.label, 'Chrome');
  assert.equal(stepsOf(deviceOf(FOX))[1]!.label, 'Local network');
  assert.equal(shortcutOf(deviceOf(WIN), 'https://a.b'), 'chrome://settings/content/siteDetails?site=https%3A%2F%2Fa.b');
  assert.equal(shortcutOf(deviceOf(FOX), 'https://a.b'), null);
});
