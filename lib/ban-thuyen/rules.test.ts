import assert from 'node:assert/strict';
import { test } from 'node:test';
import { aim, bot } from './bot.ts';
import { afloat, CELLS, clear, fire, newGame, place, randomize, ready, SHIPS, SIZE, view, type State } from './rules.ts';

const same = <T>(a: T[]) => [...a];
const shuffle = <T>(a: T[]) => [...a].sort(() => Math.random() - 0.5);

function arranged(): State {
  let s = newGame();
  for (const seat of [0, 1]) {
    SHIPS.forEach((_, ship) => { s = place(s, seat, ship, ship * SIZE, false); });
    s = ready(s, seat);
  }
  return s;
}

test('xếp thuyền: không ra ngoài biển, không chồng nhau', () => {
  let s = newGame();
  assert.equal(place(s, 0, 0, SIZE - 2, false), s);
  assert.equal(place(s, 0, 0, 9 * SIZE, true), s);
  s = place(s, 0, 0, 0, false);
  assert.equal(place(s, 0, 1, 2, true), s);
  // Dời chính thuyền đó sang chỗ đang chiếm thì được.
  assert.notEqual(place(s, 0, 0, 1, false), s);
  assert.equal(s.fleets[0]!.filter(Boolean).length, 5);
});
test('xếp ngẫu nhiên đủ thuyền, chưa xếp đủ thì chưa xong được', () => {
  let s = newGame();
  assert.equal(ready(s, 0), s);
  s = randomize(s, 0, shuffle);
  assert.equal(s.fleets[0]!.filter(Boolean).length, CELLS);
  s = ready(s, 0);
  assert.ok(s.ready[0]);
  assert.equal(s.phase, 'xep');
  // Xong rồi thì không đổi được nữa.
  assert.equal(clear(s, 0), s);
  assert.equal(place(s, 0, 0, 50, false), s);
});
test('cả hai xong thì bắt đầu bắn, mỗi phát bắn mất lượt', () => {
  let s = arranged();
  assert.equal(s.phase, 'ban');
  assert.equal(fire(s, 0).turn, 1);
  const hit = fire(s, 0); // ô 0 là thuyền lớn của ghế 1
  assert.equal(hit.hits[1]![0], 2);
  assert.equal(fire(hit, 0).hits[1]![0], 2); // ghế 1 bắn ô 0 biển ghế 0
  assert.equal(fire(fire(s, 0), 0).turn, 0);
  s = fire(s, 55);
  assert.equal(s.hits[1]![55], 1);
  assert.equal(fire(fire(s, 55), 55).hits[1]![55], 1);
});
test('bắn chìm hết thì thắng', () => {
  let s = arranged();
  let shots = 0;
  for (let ship = 0; ship < SHIPS.length; ship++) {
    for (let i = 0; i < SHIPS[ship]!; i++) {
      assert.equal(s.over, false);
      s = fire(s, ship * SIZE + i); // ghế 0 trúng
      if (!s.over) s = fire(s, 50 + shots++); // ghế 1 bắn bừa chỗ trống
    }
  }
  assert.ok(s.over);
  assert.equal(s.winner, 0);
  assert.equal(afloat(s, 1), 0);
});
test('ghế kia không thấy thuyền chưa bị bắn', () => {
  let s = arranged();
  s = fire(s, 0);
  const seen = view(s, 0);
  assert.equal(seen.fleets[1]![0], 1);
  assert.ok(seen.fleets[1]!.slice(1).every((c) => c === 0));
  assert.equal(seen.fleets[0]!.filter(Boolean).length, CELLS);
  assert.ok(view(s, null).fleets.every((f, p) => f.filter(Boolean).length === (p === 1 ? 1 : 0)));
});
test('máy xếp rồi bắn tới hết ván, chỉ dùng phần bàn của nó', () => {
  let s = newGame();
  for (let i = 0; !s.over; i++) {
    assert.ok(i < 400, 'ván bị kẹt');
    const move = bot(s, () => true)!;
    assert.ok(move);
    const [name, ...args] = move;
    const next = name === 'randomize' ? randomize(s, args[0] as number, shuffle)
      : name === 'ready' ? ready(s, args[0] as number) : fire(s, args[0] as number);
    assert.notEqual(next, s, `${name} bị từ chối`);
    s = next;
  }
  assert.notEqual(s.winner, null);
});
test('máy bắn quanh ô vừa trúng', () => {
  let s = arranged();
  s = fire(s, 2 * SIZE + 1); // ghế 0 bắn trúng thuyền buồm (hàng 2)
  s = fire(s, 99);
  assert.ok([2 * SIZE, 2 * SIZE + 2, SIZE + 1, 3 * SIZE + 1].includes(aim(view(s, 0))));
  void same;
});
