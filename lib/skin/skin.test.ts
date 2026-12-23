import assert from 'node:assert/strict';
import test from 'node:test';
import { bootData, bootScript, FX_KEY, LATEST, MOTION_KEY, pickSkin, saveSkin, SKIN_KEY } from './skin';

const stale = JSON.stringify({ skin: 'wood', latest: 'wood' }); // chọn từ trước khi có skin mới
const cases: [string | null, string][] = [
  [null, LATEST],
  ['hỏng', LATEST],
  [stale, LATEST],
  [JSON.stringify({ skin: 'khong-co', latest: LATEST }), LATEST],
  [saveSkin('wood'), 'wood'],
];

/** Chạy đoạn script trong <head> với localStorage giả. */
function boot(store: Record<string, string>) {
  const dataset: Record<string, string> = {};
  new Function('localStorage', 'document', bootScript)(
    { getItem: (k: string) => store[k] ?? null },
    { documentElement: { dataset }, currentScript: { dataset: { latest: bootData['data-latest'], skins: bootData['data-skins'] } } },
  );
  return dataset;
}

test('skin mới được ưu tiên, sau đó giữ lựa chọn của người chơi', () => {
  for (const [raw, want] of cases) assert.equal(pickSkin(raw), want, String(raw));
});

test('script trong head chọn giống pickSkin', () => {
  for (const [raw, want] of cases) assert.equal(boot(raw === null ? {} : { [SKIN_KEY]: raw }).skin, want, String(raw));
  assert.equal(boot({}).motion, 'on');
  assert.equal(boot({ [MOTION_KEY]: '0' }).motion, 'off');
  assert.equal(boot({}).fx, undefined);
  assert.equal(boot({ [FX_KEY]: '1' }).fx, 'on');
});
