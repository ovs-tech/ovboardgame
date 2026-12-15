import { turnGame } from '../turn-game.ts';
import type { Kind } from './cards.ts';
import { actor, deal, end, heal, play, respond, view, type State } from './rules.ts';

export const DauSung = turnGame<State>('dau-sung', (n, random) => deal(n, random.Shuffle), {
  play: (s, random, kind: Kind, target: number, pick?: Kind) => play(s, random.Shuffle, kind, target, pick),
  respond: (s, random, kind: Kind | null) => respond(s, random.Shuffle, kind),
  end: (s, random, drop: Kind[]) => end(s, random.Shuffle, drop),
  heal: (s, random, drop: Kind[]) => heal(s, random.Shuffle, drop),
}, { actor, view });
