// Máy đồng đội: chỉ đọc bàn mở.
import type { BotMove, Brain } from '../bot.ts';
import { HEROES, ITEMS } from './data.ts';
import {
  alive, attacksOf, BUY, canTake, canTrade, damageOf, HP, LEVEL, specialOf, type State,
} from './rules.ts';

/** Ghế máy đang có việc phải làm, null nếu đang chờ người. */
export function actor(s: State, isBot: (seat: number) => boolean = () => true): number | null {
  if (s.over) return null;
  if (s.offer && isBot(s.offer.seat)) return s.offer.seat;
  if (s.phase === 'path') return alive(s).find((p) => s.paths[p] === null && isBot(p)) ?? null;
  return isBot(s.turn) ? s.turn : null;
}

export function bot(s: State, seat: number = actor(s)!): BotMove {
  const p = s.players[seat]!;
  if (s.offer?.seat === seat) {
    // Lấy đồ cộng sát thương to nhất, không có thì đồ chắn.
    const worth = s.offer.cards.map((id) => ITEMS[id]?.dmg ?? 0.5);
    return ['take', seat, worth.indexOf(Math.max(...worth))];
  }
  if (s.phase === 'boss') return ['choose', 0];
  if (s.phase === 'hero') return ['pickHero', HEROES.findIndex((_, i) => canTake(s, i)), 0, seat % 2];
  if (canTrade(s, seat) && p.level === 1 && p.gold >= LEVEL) return ['levelUp', seat];
  if (canTrade(s, seat) && !s.offer && p.level === 2 && p.gold >= BUY && p.items.length < 3 && s.pool.length) return ['buy', seat];
  switch (s.phase) {
    case 'path':
      return ['go', seat, p.hp >= 7];
    case 'result':
      return ['proceed'];
    case 'story': {
      if (s.card!.kind !== 'choice') return ['roll'];
      const low = Math.min(...alive(s).map((q) => s.players[q]!.hp));
      const scores = s.card!.options.map((o) => (o.effect.hp ?? 0) * (low <= 4 ? 3 : 1) + (o.effect.gold ?? 0) + (o.effect.item ? 2 : 0));
      return ['choose', scores.indexOf(Math.max(...scores))];
    }
    case 'attack': {
      const f = s.fight!;
      const sp = specialOf(p);
      const hurt = f.who.some((q) => s.players[q]!.hp <= HP / 2);
      if (!p.spent && (sp.healAll || sp.healOne ? hurt : f.where !== 'side' || f.hp >= 3)) return ['special'];
      const worth = attacksOf(p).map((_, i) => {
        let sum = 0;
        for (let v = 1; v <= 20; v++) {
          const hit = damageOf(p, f.monster, i, v);
          sum += Math.min(hit.damage, f.hp) + (hit.stun ? 1 : 0) + hit.gold / 2;
        }
        return sum;
      });
      const best = worth.indexOf(Math.max(...worth));
      if (f.pick !== best) return ['declare', best];
      if (f.ready === null) {
        const gear = p.items.findIndex((g) => !g.used && (p.hp <= 6 ? ITEMS[g.id]!.block : ITEMS[g.id]!.dmg));
        if (gear >= 0 && (p.hp <= 6 || f.where !== 'side')) return ['ready', seat, gear];
      }
      return ['roll'];
    }
    default:
      return ['roll'];
  }
}

/** Máy đi khi có ghế máy phải làm việc; cuối lượt (`result`) là người bấm, máy không tự lướt qua. */
export const brain: Brain<State> = (s, isBot) => {
  const seat = actor(s, isBot);
  return seat === null || s.phase === 'result' ? null : bot(s, seat);
};
