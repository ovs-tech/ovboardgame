import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ROLE_IDS, ROLES, type Role } from './roles.ts';
import * as R from './rules.ts';

const keep = <T>(deck: T[]) => deck; // không xáo: lá thứ i về ghế i
const v = (n: number) => Array<Role>(n).fill('villager');

/** Chia đúng các lá theo thứ tự ghế rồi vào đêm 1. */
function start(cards: Role[], extra: Partial<R.Config> = {}): R.State {
  const players = cards.length - (cards.includes('thief') ? 2 : 0);
  let s = R.deal(R.create(players), { cards, captain: false, reveal: false, ...extra }, keep);
  assert.equal(s.phase, 'deal', 'bộ bài không hợp lệ');
  while (s.phase === 'deal') s = R.seen(s);
  return s;
}
/** Đi hết đêm: `moves` cho biết lượt nào làm gì, lượt khác bỏ qua. */
function night(s: R.State, moves: Partial<Record<R.Step, number[]>>): R.State {
  while (s.phase === 'night') {
    const step = s.steps[0]!;
    const next = R.act(s, R.canAct(s, step) ? moves[step] ?? [] : []);
    assert.notEqual(next, s, `kẹt ở lượt ${step}`);
    s = next;
  }
  return s;
}
const lynch = (s: R.State, seat: number | null) => R.vote(R.startVote(s), seat);

test('bộ bài mặc định hợp lệ với mọi số người', () => {
  for (const n of R.PLAYERS) assert.equal(R.configError(n, R.defaultConfig(n).cards), null);
});
test('bộ bài sai bị từ chối', () => {
  assert.ok(R.configError(5, ['wolf', 'seer', ...v(2)]));
  assert.ok(R.configError(5, ['seer', ...v(4)]));
  assert.ok(R.configError(5, ['wolf', 'sisters', ...v(3)]));
  assert.ok(R.configError(5, ['wolf', 'wolf', 'wolf', ...v(2)]));
  assert.equal(R.configError(5, ['wolf', 'thief', ...v(5)]), null);
});
test('sói không cắn sói, bảo vệ không che một người hai đêm liền', () => {
  let s = start(['wolf', 'guard', ...v(4)]);
  s = R.act(s, [2]); // bảo vệ
  assert.equal(R.act(s, [0]), s);
  s = night(s, { wolves: [2] });
  assert.equal(s.alive[2], true);
  s = R.sleep(lynch(s, null));
  assert.equal(R.act(s, [2]), s);
});
test('phù thủy cứu và độc, mỗi bình một lần', () => {
  let s = night(start(['wolf', 'witch', ...v(4)]), { wolves: [2], witch: [1, 3] });
  assert.deepEqual([s.alive[2], s.alive[3], s.potions.heal, s.potions.poison], [true, false, false, false]);
  s = R.sleep(lynch(s, null));
  assert.equal(R.canAct(s, 'witch'), false);
});
test('thợ săn chết được bắn, bắn trúng sói cuối thì dân thắng', () => {
  let s = night(start(['wolf', 'hunter', ...v(4)]), { wolves: [1] });
  assert.equal(s.phase, 'shoot');
  s = R.shoot(s, 0);
  assert.deepEqual([s.phase, s.winner], ['end', 'village']);
});
test('cặp đôi chết theo nhau; một sói một dân còn lại hai người thì cặp đôi thắng', () => {
  let s = night(start(['wolf', 'cupid', ...v(3)]), { cupid: [0, 2], wolves: [1] });
  s = lynch(s, 3);
  s = night(R.sleep(s), { wolves: [4] });
  assert.equal(s.winner, 'lovers');
  s = night(start(['wolf', 'cupid', ...v(4)]), { cupid: [2, 3], wolves: [2] });
  assert.deepEqual([s.alive[2], s.alive[3]], [false, false]);
});
test('già làng chịu một lần cắn; bị làng loại thì dân mất phép', () => {
  let s = night(start(['wolf', 'elder', 'seer', ...v(4)]), { seer: [0], wolves: [1] });
  assert.equal(s.alive[1], true);
  s = R.sleep(lynch(s, 1));
  assert.equal(s.powerless, true);
  assert.equal(R.canAct(s, 'seer'), false);
});
test('thằng ngốc sống sót lần đầu, kẻ thế thân chết khi hòa', () => {
  const s = night(start(['wolf', 'idiot', 'scapegoat', ...v(4)]), { wolves: [3] });
  const spared = lynch(s, 1);
  assert.deepEqual([spared.alive[1], spared.idiotShown], [true, true]);
  assert.equal(lynch(s, R.TIE).alive[2], false);
});
test('thiên thần bị loại ngày đầu thì thắng', () => {
  const s = lynch(night(start(['wolf', 'angel', ...v(4)]), { wolves: [2] }), 1);
  assert.equal(s.winner, 'angel');
});
test('sói nguyền biến người bị cắn thành sói', () => {
  const s = night(start(['alpha', ...v(6)]), { wolves: [1], alpha: [1] });
  assert.deepEqual([s.alive[1], s.wolf[1], s.infectUsed], [true, true, true]);
});
test('sói to xấu cắn hai người', () => {
  const s = night(start(['bigbad', ...v(6)]), { wolves: [1], bigbad: [2] });
  assert.deepEqual(s.deaths, [1, 2]);
});
test('sói trắng giết sói ở đêm chẵn', () => {
  let s = night(start(['whitewolf', 'wolf', ...v(6)]), { wolves: [2] });
  s = R.sleep(lynch(s, null));
  s = night(s, { wolves: [3], whitewolf: [1] });
  assert.equal(s.alive[1], false);
});
test('hiệp sĩ kiếm gỉ kéo theo sói bên trái ở đêm sau', () => {
  let s = night(start(['wolf', 'knight', 'wolf', ...v(4)]), { wolves: [1] });
  assert.equal(s.alive[2], true);
  s = night(R.sleep(lynch(s, null)), { wolves: [3] });
  assert.equal(s.alive[2], false);
});
test('đứa trẻ hoang thành sói khi thần tượng chết; sói lai tự chọn phe', () => {
  const s = night(start(['wolf', 'wildchild', 'halfwolf', ...v(4)]), { wildchild: [3], halfwolf: [1], wolves: [3] });
  assert.deepEqual([s.wolf[1], s.wolf[2]], [true, true]);
});
test('ăn trộm đổi lá, hai lá dư đều sói thì buộc đổi', () => {
  const s = start(['thief', ...v(4), 'wolf', 'alpha']);
  assert.equal(R.act(s, []), s);
  const taken = R.act(s, [0]);
  assert.deepEqual([taken.roles[0], taken.wolf[0]], ['wolf', true]);
});
test('người thổi sáo thắng khi ai cũng bị thôi miên', () => {
  let s = night(start(['wolf', 'piper', ...v(3)]), { wolves: [2], piper: [0, 3] });
  s = night(R.sleep(lynch(s, null)), { wolves: [3], piper: [4] });
  assert.equal(s.winner, 'piper');
});
test('cáo đánh hơi trượt thì mất phép; gấu gầm khi sói ngồi cạnh', () => {
  const s = night(start(['wolf', 'fox', 'bear', ...v(4)]), { fox: [4], wolves: [3] });
  assert.equal(s.foxLost, true);
  assert.equal(night(start(['wolf', 'bear', ...v(4)]), { wolves: [3] }).notes.length, 1);
});
test('trưởng làng được bầu, chết thì chỉ người kế vị', () => {
  let s = night(start(['wolf', ...v(5)], { captain: true }), { wolves: [1] });
  assert.equal(s.phase, 'captain');
  s = lynch(R.elect(s, 2), 2);
  assert.equal(s.phase, 'successor');
  s = R.elect(s, 3);
  assert.deepEqual([s.phase, s.captain], ['dusk', 3]);
});

test('chơi ngẫu nhiên mọi bộ vai đều đi tới kết thúc', () => {
  let seed = 1;
  const rand = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
  const shuffle = <T>(deck: T[]) => {
    for (let i = deck.length - 1; i > 0; i--) { const j = rand(i + 1); [deck[i], deck[j]] = [deck[j]!, deck[i]!]; }
    return deck;
  };
  const seats = (s: R.State) => s.alive.flatMap((a, i) => (a ? [i] : []));
  for (let game = 0; game < 2000; game++) {
    const players = R.PLAYERS[rand(R.PLAYERS.length)]!;
    let cards: Role[];
    do {
      cards = ROLE_IDS.filter((r) => !['wolf', 'villager'].includes(r) && rand(3) === 0)
        .flatMap((r) => Array<Role>((ROLES[r] as { size?: number }).size ?? 1).fill(r));
      cards.push(...Array<Role>(1 + rand(3)).fill('wolf'));
      while (cards.length < players + (cards.includes('thief') ? 2 : 0)) cards.push('villager');
    } while (R.configError(players, cards));
    let s = R.deal(R.create(players), { cards, captain: rand(2) === 0, reveal: false }, shuffle);
    for (let i = 0; !s.over; i++) {
      assert.ok(i < 3000, `ván bị kẹt: ${cards} ${s.phase} ${s.steps[0]}`);
      const any = () => seats(s)[rand(seats(s).length)]!;
      let next = s;
      if (s.phase === 'deal') next = R.seen(s);
      else if (s.phase === 'night') {
        const step = s.steps[0]!;
        if (!R.canAct(s, step)) next = R.act(s, []);
        else if (step === 'thief' || step === 'halfwolf') next = R.act(s, [rand(2)]);
        else if (step === 'alpha') next = R.act(s, rand(2) ? [1] : []);
        else if (step === 'witch') next = R.act(s, [0, s.potions.poison && rand(3) === 0 ? any() : -1]);
        else next = R.act(s, shuffle(R.targets(s, step)).slice(0, R.picks(s, step)));
      } else if (s.phase === 'shoot') next = R.shoot(s, any());
      else if (s.phase === 'captain' || s.phase === 'successor') next = R.elect(s, any());
      else if (s.phase === 'day') next = R.startVote(s);
      else if (s.phase === 'vote') next = R.vote(s, rand(6) === 0 ? R.TIE : any());
      else if (s.phase === 'dusk') next = R.sleep(s);
      assert.notEqual(next, s, `nước bị từ chối: ${s.phase} ${s.steps[0]} ${cards}`);
      s = next;
    }
    assert.ok(s.winner);
  }
});
