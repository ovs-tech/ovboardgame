import assert from 'node:assert/strict';
import test from 'node:test';
import { DICTS } from '../i18n/dict';
import { daypart, fitsSeats, headingKey, isWeekend, longest, special, subKey, suggest, surprise, type Candidate } from './tonight';

const at = (iso: string) => new Date(iso); // không có múi giờ: giờ địa phương

const G: Candidate[] = [
  { slug: 'bai-cao', min: 2, max: 6, time: '1–5 phút' },
  { slug: 'tien-len', min: 2, max: 4, time: '5–10 phút' },
  { slug: 'ti-phu', min: 2, max: 4, time: '20–40 phút' },
  { slug: 'dao-hoang', min: 2, max: 4, time: '40–75 phút' },
  { slug: 'lap-ban', min: 2, max: 4, time: '30–50 phút' },
  { slug: 'ky-quan', min: 3, max: 6, time: '30–45 phút' },
  { slug: 'co-vua', min: 2, max: 2, time: '10–40 phút' },
  { slug: 'ma-soi', min: 5, max: 18, time: '20–45 phút', bots: false },
];

test('buổi trong ngày', () => {
  const cases: [string, string][] = [
    ['2026-03-04T04:59:00', 'night'], ['2026-03-04T05:00:00', 'morning'], ['2026-03-04T10:59:00', 'morning'],
    ['2026-03-04T11:00:00', 'noon'], ['2026-03-04T14:00:00', 'afternoon'], ['2026-03-04T18:00:00', 'evening'],
    ['2026-03-04T22:00:00', 'night'], ['2026-03-04T00:30:00', 'night'],
  ];
  for (const [iso, want] of cases) assert.equal(daypart(at(iso)), want, iso);
});

test('cuối tuần tính cả tối thứ sáu', () => {
  assert.equal(isWeekend(at('2026-03-07T10:00:00')), true); // thứ bảy
  assert.equal(isWeekend(at('2026-03-04T20:00:00')), false); // thứ tư
  assert.equal(isWeekend(at('2026-03-06T17:00:00')), false); // thứ sáu chiều
  assert.equal(isWeekend(at('2026-03-06T19:00:00')), true); // thứ sáu tối
});

test('dịp đặc biệt', () => {
  assert.equal(special(at('2026-12-24T20:00:00')), 'noel');
  assert.equal(special(at('2026-12-31T20:00:00')), 'newyear');
  assert.equal(special(at('2026-02-16T20:00:00')), 'tet'); // 30 Tết
  assert.equal(special(at('2026-02-20T20:00:00')), 'tet'); // mùng 4
  assert.equal(special(at('2026-02-23T20:00:00')), null);
  assert.equal(special(at('2026-09-25T20:00:00')), 'trungthu');
  assert.equal(special(at('2026-03-04T20:00:00')), null);
});

test('mọi khoá tiêu đề và lời dẫn đều có chữ', () => {
  for (let h = 0; h < 24; h++) for (const day of ['2026-03-04', '2026-03-07', '2026-12-24', '2026-02-17', '2026-09-25', '2026-12-31']) {
    const d = at(`${day}T${String(h).padStart(2, '0')}:10:00`);
    assert.ok(DICTS.vi[headingKey(d)], `${day} ${h} heading`);
    assert.ok(DICTS.vi[subKey(d)], `${day} ${h} sub`);
  }
});

test('longest đọc số phút lớn nhất', () => {
  assert.equal(longest('10–30 phút'), 30);
  assert.equal(longest('3 phút'), 3);
});

test('gợi ý chỉ gồm hộp vừa số người', () => {
  const now = at('2026-03-04T20:00:00');
  for (const seats of [1, 2, 3, 5]) {
    for (const p of suggest(now, G, { seats, plays: {} }, 10)) {
      assert.ok(fitsSeats(G.find((g) => g.slug === p.slug)!, seats), `${seats} người: ${p.slug}`);
    }
  }
  assert.ok(!suggest(now, G, { seats: 1, plays: {} }, 10).some((p) => p.slug === 'ma-soi'), 'ma sói không có máy chơi thay');
});

test('buổi trưa thích ván gọn, tối cuối tuần thích ván dài', () => {
  const noon = suggest(at('2026-03-04T12:00:00'), G, { seats: 0, plays: {} }, 2).map((p) => p.slug);
  assert.ok(noon.every((s) => longest(G.find((g) => g.slug === s)!.time) <= 25), noon.join());
  const sat = suggest(at('2026-03-07T20:00:00'), G, { seats: 0, plays: {} }, 2).map((p) => p.slug);
  assert.ok(sat.every((s) => longest(G.find((g) => g.slug === s)!.time) >= 40), sat.join());
});

test('dịp Tết đẩy bài cào lên và ghi lý do', () => {
  const [first] = suggest(at('2026-02-17T20:00:00'), G, { seats: 0, plays: {} });
  assert.equal(first!.why, 'holiday');
});

test('gợi ý ổn định trong cùng buổi và có hộp chưa chơi khi đã có lịch sử', () => {
  const now = at('2026-03-04T20:00:00');
  assert.deepEqual(suggest(now, G, { seats: 0, plays: {} }), suggest(at('2026-03-04T20:45:00'), G, { seats: 0, plays: {} }));
  const picks = suggest(now, G, { seats: 0, plays: { 'tien-len': 5, 'bai-cao': 4, 'ti-phu': 3 } }, 7);
  assert.ok(picks.some((p) => p.why === 'fresh'));
});

test('surprise chọn trong số hộp vừa và tránh hộp đã loại', () => {
  assert.equal(surprise(G, 5, 0.99), 'ma-soi'); // 5 người: bài cào, kỳ quan, ma sói
  assert.equal(surprise(G, 2, 0, ['bai-cao']) !== 'bai-cao', true);
  assert.equal(surprise([], 2, 0.5), null);
});
