import { turnBrain } from '../bot.ts';
import type { BotMove } from '../bot.ts';
import { CARDS, SPACES, type Gain } from './cards.ts';
import { canPlace, type State } from './rules.ts';

const gain = (g: Gain) => (g.xu ?? 0) + (g.gao ?? 0) * 0.9 + (g.troop ?? 0) * 2 + (g.draw ?? 0) * 1.5 + (g.vp ?? 0) * 6 + (g.fac?.[1] ?? 0) * 1.5;
const cardWorth = (id: number) => { const c = CARDS[id]!; return c.buy * 1.5 + c.force * 1.2 + gain(c.put) + c.cost * 0.4; };

export function bot(s: State): BotMove {
  const p = s.turn, pl = s.players[p]!;
  if (s.phase === 'buy') {
    const slot = s.market.map((id, i) => ({ id, i })).filter((x) => CARDS[x.id]!.cost <= pl.power).sort((a, b) => cardWorth(b.id) - cardWorth(a.id))[0];
    return slot ? ['buy', slot.i] : ['done'];
  }
  let best: { card: number; space: number; v: number } | null = null;
  for (const card of new Set(pl.hand)) {
    for (let space = 0; space < SPACES.length; space++) {
      if (!canPlace(s, p, { card, space })) continue;
      const sp = SPACES[space]!;
      const v = gain(sp.gain) - (sp.pay?.xu ?? 0) - (sp.pay?.gao ?? 0) * 0.9 + gain(CARDS[card]!.put) - (CARDS[card]!.buy + CARDS[card]!.force) * 0.7;
      if (!best || v > best.v) best = { card, space, v };
    }
  }
  return best && best.v > 0 ? ['place', { card: best.card, space: best.space }] : ['reveal'];
}

export const brain = turnBrain(bot);
