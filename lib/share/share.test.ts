import { test } from 'node:test';
import assert from 'node:assert/strict';
import { awards } from '../ca-ngua/report.ts';
import { DEFAULTS, newGame, pass, play, roll } from '../ca-ngua/rules.ts';
import { chronicle } from '../ma-soi/report.ts';
import { decodeHouse, encodeHouse } from './house.ts';
import { addCaNgua, addPlay } from './records.ts';

test('cá ngựa: đếm đá, lượt chờ và ngựa lên thang đầu tiên', () => {
  let s = newGame(2);
  s = pass(roll(s, 3)); // Đỏ không đi được
  s = { ...s, turn: 0, horses: [[2, -1, -1, -1], [], [33, -1, -1, -1], []] };
  s = play(roll(s, 3), 0); // ô 5 = ô 33 của Vàng (2*14+33-56)
  assert.deepEqual(s.stats!.last, { by: 0, victim: 2 });
  s = play(roll({ ...s, turn: 0, horses: [[55, -1, -1, -1], [], [-1, -1, -1, -1], []] }, 4), 0);
  assert.deepEqual(awards(s).map((a) => [a.color, a.title]), [
    [0, 'Vua về chuồng'],
    [0, 'Sát thủ: đá 1 lần'],
    [2, 'Bị đá nhiều nhất: 1 lần'],
    [0, 'Xui nhất: 1 lượt chờ'],
  ]);
});

test('biên bản ma sói gom theo đêm', () => {
  assert.deepEqual(chronicle([
    { night: 1, seat: 2, cause: 'wolf', wolf: false },
    { night: 1, seat: 5, cause: 'vote', wolf: false },
    { night: 2, seat: 1, cause: 'vote', wolf: true },
  ]), [
    { night: 1, lines: ['Sói cắn Người 3.', 'Làng loại nhầm Người 6.'] },
    { night: 2, lines: ['Làng loại Người 2: đúng là sói.'] },
  ]);
});

test('link luật nhà: đóng gói rồi mở lại, mã lạ thì bỏ', () => {
  const house = { ...DEFAULTS, dice: 2 as const, jump: true };
  assert.deepEqual(decodeHouse(encodeHouse(house)), house);
  for (const bad of [null, '', '31111', '1111', '10000x']) assert.equal(decodeHouse(bad), null);
});

test('kỷ lục: giữ ván nhanh nhất và lần đá nhiều nhất', () => {
  let r = addPlay(addPlay({ plays: {} }, 'ca-ngua', 10), 'ca-ngua', 20);
  r = addCaNgua(addCaNgua(r, 500, 'Vàng', 7), 900, 'Đỏ', 3);
  assert.deepEqual(r, { plays: { 'ca-ngua': 2 }, last: { 'ca-ngua': 20 }, fastest: 500, kicks: { name: 'Vàng', n: 7 } });
});
