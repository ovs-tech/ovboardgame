import { turnBrain } from '../bot.ts';
import type { BotMove } from '../bot.ts';
import { bidding, canBid, canPlay, rankOf, suitOf, winnerOf, type State } from './rules.ts';

export function bot(s: State): BotMove {
  const hand = s.hands[s.turn]!;
  const strong = (c: number) => rankOf(c) + (suitOf(c) === suitOf(s.trump) ? 13 : 0);
  if (bidding(s)) {
    const want = hand.filter((c) => strong(c) >= 12).length;
    return ['bid', [want, want - 1, want + 1, 0, 1].find((n) => canBid(s, n))!];
  }
  const cards = hand.filter((c) => canPlay(s, c)).sort((a, b) => strong(a) - strong(b));
  const wins = (c: number) => winnerOf([...s.trick, { card: c, by: s.turn }], s.trump) === s.turn;
  // Còn thiếu nước thì ăn bằng lá nhỏ nhất đủ thắng, đủ rồi thì né bằng lá to nhất không thắng.
  const need = s.won[s.turn]! < s.bids[s.turn]!;
  const pick = need ? (s.trick.length ? cards.find(wins) : cards[cards.length - 1]) : s.trick.length ? [...cards].reverse().find((c) => !wins(c)) : cards[0];
  return ['play', pick ?? (need ? cards[0]! : cards[cards.length - 1]!)];
}

export const brain = turnBrain(bot);
