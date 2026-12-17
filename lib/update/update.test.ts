import test from 'node:test';
import assert from 'node:assert/strict';
import { cacheOf, compare } from './update';

test('cacheOf đọc tên cache trong sw.js', () => {
  assert.equal(cacheOf("const CACHE = 'ovbg-abc123';\nconst URLS = [];"), 'ovbg-abc123');
  assert.equal(cacheOf('<html>404</html>'), null);
});

test('compare', () => {
  assert.equal(compare(['ovbg-a'], 'ovbg-a'), 'latest');
  assert.equal(compare(['ovbg-a'], 'ovbg-b'), 'newer');
  assert.equal(compare([], null), 'dev');
});
