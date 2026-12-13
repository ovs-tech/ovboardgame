import { turnGame } from '../turn-game.ts';
import { deal, offer, proceed, tell, vote, view, type State } from './rules.ts';

export const TranhMong = turnGame<State>('tranh-mong', (n, random) => deal(n, random.Shuffle), {
  tell: (s, _, card: number, clue: string) => tell(s, card, clue),
  offer: (s, random, card: number) => offer(s, random.Shuffle, card),
  vote: (s, _, card: number) => vote(s, card),
  proceed: (s, random) => proceed(s, random.Shuffle),
}, { view });
