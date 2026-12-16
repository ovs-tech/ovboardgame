import { tr } from './index';
import assert from 'node:assert/strict';
import test from 'node:test';
import { DICTS, vi } from './dict';
import { GAME_TEXT } from './games';
import { localGame, pickLang, translate } from './index';
import { LANGS } from './lang';
import { GAMES } from '../../app/games';

const vars = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join();

test('mọi ngôn ngữ đủ khoá và dùng cùng biến thay thế', () => {
  for (const lang of LANGS) for (const key of Object.keys(vi) as (keyof typeof vi)[]) {
    const text = DICTS[lang.id][key];
    assert.ok(text, `${lang.id}: thiếu ${key}`);
    assert.equal(vars(text), vars(vi[key]), `${lang.id}: biến của ${key}`);
  }
});

test('mọi hộp game có tên và lời giới thiệu ở mọi ngôn ngữ', () => {
  for (const g of GAMES) for (const lang of ['en', 'zh', 'ja'] as const) {
    const words = GAME_TEXT[g.slug]?.[lang];
    assert.ok(words?.name && words.about, `${g.slug} (${lang})`);
  }
  assert.deepEqual(Object.keys(GAME_TEXT).filter((s) => !GAMES.some((g) => g.slug === s)), []);
});

test('chọn ngôn ngữ: đã lưu, trình duyệt, mặc định', () => {
  assert.equal(pickLang('ja', ['en-US']), 'ja');
  assert.equal(pickLang(null, ['fr-FR', 'zh-CN']), 'zh');
  assert.equal(pickLang(null, ['en-GB']), 'en');
  assert.equal(pickLang('xx', ['fr']), 'vi');
  assert.equal(pickLang(null), 'vi');
});

test('translate thay biến và dịch thời lượng', () => {
  assert.equal(translate('en', 'shelf.openInfo', { game: 'Chess', n: 2 }), 'Chess · 2 players');
  assert.equal(localGame('en', GAMES[0]!).time, '10–30 min');
  assert.equal(localGame('ja', GAMES[0]!).name, 'お馬さんレース');
  assert.equal(localGame('vi', GAMES[0]!).name, 'Cờ cá ngựa');
});

test('tr bỏ qua đối số false từ `điều kiện && chữ`', () => {
  assert.equal(tr('Lượt {0}{1}', 'A', false), 'Lượt A');
});
