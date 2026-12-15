import assert from 'node:assert/strict';
import { test } from 'node:test';
import { deal, offer, proceed, tell, vote } from './rules.ts';

const same = <T>(a: T[]) => [...a];

test('chơi tới khi có người đủ điểm', () => {
  for (const n of [3, 4, 6]) {
    let s = deal(n, same);
    for (let i = 0; !s.over; i++) {
      assert.ok(i < 2000, 'ván bị kẹt');
      const next = s.phase === 'ke' ? tell(s, s.hands[s.turn]![0]!, 'mơ')
        : s.phase === 'gop' ? offer(s, same, s.hands[s.turn]![0]!)
        // Người đầu đoán đúng, người sau đoán sai để người kể có điểm.
        : s.phase === 'doan' ? vote(s, (s.table.find((t) => t.by !== s.turn && (t.by === s.teller) === (s.turn === (s.teller + 1) % n))!).card)
        : proceed(s, same);
      assert.notEqual(next, s);
      s = next;
    }
  }
});
