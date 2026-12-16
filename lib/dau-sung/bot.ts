import { turnBrain } from '../bot.ts';
import type { BotMove } from '../bot.ts';
import { CARDS, type Kind } from './cards.ts';
import { actor, alive, answers, canPlay, type State } from './rules.ts';

const WORTH: Partial<Record<Kind, number>> = { ruou: 5, ne: 4, ban: 3 };

/** Máy chỉ biết vai của mình và của Cảnh trưởng. */
export function bot(s: State): BotMove {
  const who = actor(s);
  const me = s.players[who]!;
  if (s.pending) {
    const list = answers(s);
    if (s.pending.kind === 'chophien') return ['respond', [...list].sort((a, b) => (WORTH[b] ?? 2) - (WORTH[a] ?? 2))[0]!];
    return ['respond', list[0] ?? null];
  }
  const sheriff = s.players.findIndex((p) => p.role === 'canhsat');
  // Cướp nhắm Cảnh trưởng; phe luật né Cảnh trưởng; kẻ hai mang để Cảnh trưởng tới cuối.
  const foes = alive(s).filter((p) => p !== who && !((me.role === 'pho' || (me.role === 'phan' && alive(s).length > 2)) && p === sheriff))
    .sort((a, b) => Number(me.role === 'cuop' && b === sheriff) - Number(me.role === 'cuop' && a === sheriff) || s.players[a]!.life - s.players[b]!.life);
  for (const kind of [...new Set(me.hand)]) {
    if (canPlay(s, kind)) return ['play', kind, -1];
    for (const t of foes) {
      if (!canPlay(s, kind, t)) continue;
      if (kind === 'moctui' || kind === 'phada') {
        const foe = s.players[t]!;
        return ['play', kind, t, foe.hand.length ? undefined : foe.gear[0]];
      }
      return ['play', kind, t];
    }
  }
  const spare = [...me.hand].sort((a, b) => (WORTH[a] ?? (CARDS[a].gear ? 1 : 2)) - (WORTH[b] ?? (CARDS[b].gear ? 1 : 2)));
  return ['end', spare.slice(0, Math.max(0, me.hand.length - me.life))];
}

export const brain = turnBrain(bot);
