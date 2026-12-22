import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GAMES } from '../../app/games';
import { sceneBackground, SCENES } from './scenes';

// Độ sáng tương đối theo WCAG.
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const PAPER = luminance('#f8efe0');

test('mỗi game trên kệ có một cảnh nền riêng', () => {
  for (const { slug } of GAMES) assert.ok(sceneBackground(slug), slug);
  assert.equal(new Set(GAMES.map((g) => sceneBackground(g.slug))).size, GAMES.length);
});

test('chữ sáng đọc được trên nền (tương phản từ 4.5)', () => {
  for (const [slug, { sky }] of Object.entries(SCENES)) {
    for (const color of sky) assert.ok((PAPER + 0.05) / (luminance(color) + 0.05) >= 4.5, `${slug} ${color}`);
  }
});

test('nội dung SVG không còn giá trị hỏng', () => {
  for (const [slug, s] of Object.entries(SCENES)) {
    assert.doesNotMatch([s.head, s.foot, s.tile?.[2]].join(''), /NaN|undefined|\[object/, slug);
  }
});
