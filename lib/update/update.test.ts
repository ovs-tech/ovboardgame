import test from 'node:test';
import assert from 'node:assert/strict';
import { versionOf } from './update';

test('versionOf đọc phiên bản trong sw.js', () => {
  assert.equal(versionOf("const VERSION = '1.2.3';\nconst CACHE = 'ovbg-abc123';"), '1.2.3');
  assert.equal(versionOf('<html>404</html>'), null);
});
