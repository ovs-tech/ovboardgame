// Liêng: 3 lá, một vòng tố. Sáp > liêng > ba tây > nút; bằng nhau thì so lá lớn nhất rồi tới chất.
import { betting, type Variant } from '../betting.ts';
import { DECK, num } from '../cards.ts';
import { three } from '../three.ts';

export const variant: Variant = {
  deck: DECK,
  start: 3,
  cards: 3,
  strength: (hand) => [...three(hand), Math.max(...hand.map((c) => num(c) * 4 + (c & 3)))],
  opener: (s) => s.first,
};
export const rules = betting(variant);
