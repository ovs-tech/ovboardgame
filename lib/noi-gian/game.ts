import { turnGame } from '../turn-game.ts';
import { deal, pick, play, propose, ready, view, vote, type State } from './rules.ts';

export const NoiGian = turnGame<State>('noi-gian', (n, random) => deal(n, random.Shuffle), {
  ready: (s, _, seat: number) => ready(s, seat),
  pick: (s, _, who: number) => pick(s, who),
  propose: (s) => propose(s),
  vote: (s, _, seat: number, yes: boolean) => vote(s, seat, yes),
  play: (s, _, seat: number, success: boolean) => play(s, seat, success),
}, { seated: ['ready', 'vote', 'play'], stale: ['ready', 'vote', 'play'], view });
