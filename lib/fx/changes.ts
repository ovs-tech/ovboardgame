// So hai thế liền nhau: ghế nào vừa được, mất hay bị loại. Đọc thẳng các trường công khai của State, không cần game khai báo gì.

export type What = 'score' | 'vp' | 'coin' | 'life' | 'out' | 'reveal';
export interface Change { seat: number; what: What; n: number }

type Any = Record<string, any>;

// Mỗi loại: cách lấy con số của từng ghế. Trường không có thì bỏ qua.
const READ: [What, (s: Any) => unknown[] | undefined][] = [
  ['score', (s) => s.scores],
  ['score', (s) => s.boards?.map((b: Any) => b?.score)],
  ['score', (s) => players(s)?.map((p) => (Array.isArray(p.res) && s.terrain ? sum(p.res) : undefined))], // đảo hoang: tài nguyên
  ['vp', (s) => players(s)?.map((p) => p.vp ?? p.points)],
  ['coin', (s) => s.coins ?? s.money ?? players(s)?.map((p) => p.coins ?? p.xu ?? p.gold)],
  ['life', (s) => players(s)?.map((p) => p.life ?? p.hp)],
  // Còn sống: 1; bị loại, phá sản, làm đổ tháp: 0.
  ['out', (s) => s.alive?.map(Number) ?? s.out?.map((o: boolean) => Number(!o)) ?? (typeof s.players === 'number' && 'loser' in s ? Array.from({ length: s.players }, (_, p) => Number(s.loser !== p)) : undefined)],
  // Mật thám: số thẻ đã lộ của mỗi người, và lộ hết là bị loại.
  ['reveal', (s) => tiles(s)?.map((h) => h.filter((t) => t.shown).length)],
  ['out', (s) => tiles(s)?.map((h) => Number(h.some((t) => !t.shown)))],
];
const players = (s: Any): Any[] | undefined => (Array.isArray(s.players) && typeof s.players[0] === 'object' ? s.players : undefined);
const tiles = (s: Any): Any[][] | undefined => (s.hands?.[0]?.[0]?.shown === undefined ? undefined : s.hands);
const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);

export function changes(before: object, after: object): Change[] {
  const a = before as Any, b = after as Any;
  if (a === b || (a.over && !b.over)) return []; // ván mới: điểm về 0 không phải là mất điểm
  return READ.flatMap(([what, read]) => {
    const was = read(a), now = read(b);
    if (!was || !now) return [];
    return now.flatMap((value, seat) => {
      const old = was[seat];
      if (typeof value !== 'number' || typeof old !== 'number' || value === old) return [];
      // Hết mạng là bị loại; "còn sống" thì chỉ báo lúc mất.
      if (what === 'out') return value < old ? [{ seat, what, n: 0 }] : [];
      if (what === 'reveal' && value < old) return [];
      return [{ seat, what: what === 'life' && value <= 0 ? ('out' as const) : what, n: value - old }];
    });
  });
}
