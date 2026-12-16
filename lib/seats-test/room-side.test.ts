import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSide, type Link } from '../room-side';

/** Hai đầu của một đường nối, gói tới ngay. */
function pair(seat: number) {
  const make = () => {
    const runs: Record<string, ((data?: unknown) => void)[]> = {};
    return {
      open: false,
      metadata: { playerID: String(seat) },
      on(event: string, run: (data?: unknown) => void) { (runs[event] ??= []).push(run); },
      fire(event: string, data?: unknown) { runs[event]?.forEach((r) => r(data)); },
    } as any;
  };
  const a = make();
  const b = make();
  a.send = (d: unknown) => b.fire('data', d);
  b.send = (d: unknown) => a.fire('data', d);
  a.close = b.close = () => { a.open = b.open = false; a.fire('close'); b.fire('close'); };
  const start = () => { a.open = b.open = true; a.fire('open'); b.fire('open'); };
  return { atHost: a as Link, atGuest: b as Link, start };
}

test('tên, có mặt, đổi tên và mời ra', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let hostNames: string[] = [], hostLive: boolean[] = [], guestNames: string[] = [], kicked = false;
  const host = createSide({ seat: 0, devices: 3, name: 'Vũ', onChange: (n, l) => { hostNames = n; hostLive = l; }, onKicked: () => {} });
  const guest = createSide({ seat: 1, devices: 3, name: '  Lan  ', onChange: (n) => { guestNames = n; }, onKicked: () => { kicked = true; } });
  const link = pair(1);
  host.accept(link.atHost);
  guest.attach(link.atGuest);
  host.start();
  assert.deepEqual(hostLive, [false, false, false]); // chưa mở thì chưa tính là đã vào
  link.start();
  assert.deepEqual(hostLive, [false, true, false]);
  assert.deepEqual(guestNames, ['Vũ', 'Lan', '']);

  guest.rename(2, 'ghế khác'); // máy khách không sửa được tên người khác
  guest.rename(1, 'Lan Anh quá dài tên');
  assert.equal(hostNames[1], 'Lan Anh quá');
  host.rename(1, 'Bé');
  assert.equal(guestNames[1], 'Bé');

  host.kick(1);
  assert.equal(kicked, true);
  assert.deepEqual(hostLive, [false, false, false]);
  assert.equal(hostNames[1], '');
  t.mock.timers.tick(500);
  assert.equal(link.atHost.open, false);
});

test('cùng xem hướng dẫn rồi mới chơi', () => {
  let table = { full: false, ready: 0, go: false }, seen = table;
  const host = createSide({ seat: 0, devices: 3, name: 'Vũ', onChange: (_n, _l, x) => { table = x; }, onKicked: () => {} });
  const guest = (seat: number) => createSide({ seat, devices: 3, name: '', onChange: (_n, _l, x) => { if (seat === 1) seen = x; }, onKicked: () => {} });
  const [one, two] = [guest(1), guest(2)];
  const links = [pair(1), pair(2)];
  host.start();
  host.accept(links[0]!.atHost); one.attach(links[0]!.atGuest); links[0]!.start();
  assert.equal(table.full, false);
  host.accept(links[1]!.atHost); two.attach(links[1]!.atGuest); links[1]!.start();
  assert.equal(seen.full, true);

  one.done();
  host.done();
  assert.deepEqual(seen, { full: true, ready: 2, go: false });
  links[0]!.atHost.close(); // rớt mạng thì tạm không tính
  assert.equal(table.ready, 1);
  const again = pair(1);
  host.accept(again.atHost); one.attach(again.atGuest); again.start(); // vào lại tự báo đã xem
  assert.equal(table.ready, 2);

  two.done();
  assert.deepEqual(seen, { full: true, ready: 3, go: true });
  links[1]!.atHost.close(); // đã bắt đầu thì không quay lại đợi
  assert.equal(seen.go, true);
});

test('chủ phòng cho bắt đầu luôn', () => {
  let go = false;
  const host = createSide({ seat: 0, devices: 2, name: '', onChange: (_n, _l, x) => { go = x.go; }, onKicked: () => {} });
  host.done();
  assert.equal(go, false);
  host.go();
  assert.equal(go, true);
});

test('ghế máy chơi thay có tên sẵn và tới được máy khách', () => {
  let guestNames: string[] = [];
  const host = createSide({ seat: 0, devices: 2, bots: 2, name: 'Vũ', onChange: () => {}, onKicked: () => {} });
  const guest = createSide({ seat: 1, devices: 2, bots: 2, name: 'Lan', onChange: (n) => { guestNames = n; }, onKicked: () => {} });
  const link = pair(1);
  host.start(); guest.start();
  host.accept(link.atHost); guest.attach(link.atGuest);
  link.start();
  assert.deepEqual(guestNames, ['Vũ', 'Lan', 'Máy 1', 'Máy 2']);
});
