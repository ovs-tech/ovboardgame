// Xì tố bộ 32 lá (7 tới A): 1 lá úp, 4 lá ngửa, tố sau mỗi lần chia.
import { betting, type State, type Variant } from '../betting.ts';
import { DECK, num } from '../cards.ts';
import { compareKeys, evaluate } from '../poker.ts';

/** Lá đầu của mỗi người là lá úp. */
export const upCards = (hand: number[]) => hand.slice(1);

export const variant: Variant = {
  deck: DECK.filter((c) => num(c) >= 7),
  start: 2,
  cards: 5,
  strength: evaluate,
  // Bài ngửa lớn nhất nói trước.
  opener: (s: State) =>
    s.hands
      .map((h, p) => ({ p, key: evaluate(upCards(h)) }))
      .filter(({ p }) => !s.folded[p])
      .sort((a, b) => compareKeys(b.key, a.key))[0]!.p,
};
export const rules = betting(variant);
