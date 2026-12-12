import assert from 'node:assert/strict';
import { test } from 'node:test';
import { stepToward } from './anim.ts';

test('đi từng ô qua cửa chuồng lên thang, đá sau khi tới nơi', () => {
  let shown = [[53, -1], [7, -1]];
  const target = [[102, -1], [-1, -1]];
  const path: number[] = [];
  let kickedAt = -1;
  for (let s = stepToward(shown, target); s; s = stepToward(shown, target)) {
    shown = s.horses;
    path.push(shown[0]![0]!);
    if (s.kicked) kickedAt = path.length;
  }
  assert.deepEqual(path, [54, 55, 101, 102, 102]);
  assert.equal(kickedAt, 5);
  assert.deepEqual(shown, target);
});
