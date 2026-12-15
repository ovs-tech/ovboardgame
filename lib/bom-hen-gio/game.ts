import { turnGame } from '../turn-game.ts';
import { deal, draw, give, nope, place, play, resolve, type Kind, view, type State } from './rules.ts';

export const BomHenGio = turnGame<State>('bom-hen-gio', (n, random) => deal(n, random.Shuffle), {
  play: (s, _, kind: Kind, count: number, target: number, want: Kind | null) => play(s, kind, count, target, want),
  nope: (s, _, seat: number) => nope(s, seat),
  resolve: (s, random) => resolve(s, random.Shuffle),
  give: (s, _, kind: Kind) => give(s, kind),
  draw: (s) => draw(s),
  // Không chọn chỗ thì giấu ngẫu nhiên.
  place: (s, random, at?: number) => place(s, at ?? random.Shuffle(Array.from({ length: s.deck.length + 1 }, (_, i) => i))[0]!),
}, { seated: ['nope'], anyone: ['resolve'], actor: (s) => s.favor ?? s.turn, view });
