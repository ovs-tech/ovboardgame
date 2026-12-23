import assert from 'node:assert/strict';
import test from 'node:test';
import { GAMES } from '../../app/games';
import { stepSound } from './sound';

test('mọi game trên kệ có tiếng đi nước riêng, trừ cá ngựa và ma sói', () => {
  for (const { slug } of GAMES) assert.equal(stepSound(slug) === 'step', slug === 'ca-ngua' || slug === 'ma-soi', slug);
});
