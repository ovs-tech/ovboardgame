// Kệ game tìm ván dở bằng `saveKey`: phải đúng khoá mà từng game dùng để lưu.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GAMES, saveKey } from '../../app/games.ts';

test('khoá lưu ván khớp với từng game', async () => {
  const wrong: string[] = [];
  for (const { slug } of GAMES) {
    if (slug === 'ca-ngua') continue;
    const game: any = Object.values(await import(`../${slug}/game.ts`)).find((g: any) => g?.name === slug);
    assert.ok(game, `không thấy game ${slug}`);
    // Game cho đi ngoài lượt lưu ở v2, còn lại v1.
    if (saveKey(slug) !== `ovbg.${slug}.v${game.turn?.activePlayers ? 2 : 1}`) wrong.push(slug);
  }
  assert.deepEqual(wrong, []);
  assert.equal(saveKey('ca-ngua'), 'ovbg.ca-ngua.v3');
});
