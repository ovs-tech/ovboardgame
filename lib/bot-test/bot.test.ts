import assert from 'node:assert/strict';
import { test } from 'node:test';
import { botSeat } from '../bot.ts';
import { DECK } from '../cards.ts';
import { bot as chess } from '../co-vua/bot.ts';
import * as vua from '../co-vua/rules.ts';
import { bot as caNgua } from '../ca-ngua/bot.ts';
import * as cn from '../ca-ngua/rules.ts';
import { bot as oAnQuan } from '../o-an-quan/bot.ts';
import * as oaq from '../o-an-quan/rules.ts';
import { bot as xiangqi } from '../co-tuong/bot.ts';
import * as tuong from '../co-tuong/rules.ts';
import { bot as tienLen } from '../tien-len/bot.ts';
import * as tl from '../tien-len/rules.ts';
import { bot as xiLat } from '../xi-lat/bot.ts';
import * as xl from '../xi-lat/rules.ts';

test('luôn chừa một người', () => {
  assert.deepEqual([0, 1, 2].map((p) => botSeat(p, 3, 1)), [false, false, true]);
  assert.deepEqual([0, 1].map((p) => botSeat(p, 2, 5)), [false, true]);
});
test('máy cờ vua thấy chiếu hết một nước', () => {
  let s = vua.newGame();
  for (const [a, b] of [[53, 45], [12, 28], [54, 38]]) s = vua.play(s, a!, b!);
  const [, from, to] = chess(s)!;
  assert.deepEqual([from, to], [3, 39]);
});
test('máy cờ tướng đi nước hợp lệ', () => {
  let s = tuong.newGame();
  for (let i = 0; i < 6; i++) {
    const [, from, to] = xiangqi(s)!;
    const next = tuong.play(s, from as number, to as number);
    assert.notEqual(next, s);
    s = next;
  }
});
test('máy tiến lên đánh hết ván mà không kẹt', () => {
  for (const n of [2, 3, 4]) {
    let s = tl.deal(n, [...DECK].sort((a, b) => ((a * 29) % 52) - ((b * 29) % 52)));
    for (let i = 0; !s.over; i++) {
      assert.ok(i < 500, 'ván bị kẹt');
      const [move, cards] = tienLen(s);
      const next = move === 'play' ? tl.play(s, cards as number[]) : tl.pass(s);
      assert.notEqual(next, s);
      s = next;
    }
  }
});
test('máy xì lát chơi tới khi tính điểm', () => {
  let s = xl.deal(4, DECK);
  for (let i = 0; !s.over; i++) {
    assert.ok(i < 40, 'ván bị kẹt');
    const next = xiLat(s)[0] === 'hit' ? xl.hit(s) : xl.stand(s);
    assert.notEqual(next, s);
    s = next;
  }
});
test('máy ô ăn quan chơi hết ván', () => {
  let s = oaq.newGame();
  for (let i = 0; !s.over && i < 12; i++) {
    const [, from, dir] = oAnQuan(s);
    const next = oaq.sow(s, from as number, dir as number);
    assert.notEqual(next, s);
    s = next;
  }
});
test('máy cá ngựa đi con ít bị đá hơn', () => {
  // Hai con như nhau, con 0 đi xong sẽ đứng ngay trước mặt ngựa đối phương.
  const s = cn.newGame(2);
  s.horses[0] = [27, 40, cn.YARD, cn.YARD];
  s.horses[2] = [0, cn.YARD, cn.YARD, cn.YARD]; // ô chung 28
  s.dice = [3];
  assert.equal(caNgua(s), 1);
});
