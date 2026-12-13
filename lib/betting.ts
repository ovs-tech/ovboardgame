// Vòng tố dùng chung cho liêng và xì tố. Chỉ tính điểm ảo, không đặt tiền.
import { compareKeys } from './poker.ts';

export type State = {
  hands: number[][];
  deck: number[];
  folded: boolean[];
  acted: boolean[];
  bets: number[]; // đã bỏ trong vòng này
  pot: number;
  raises: number; // số lần tố trong vòng
  round: number;
  scores: number[];
  turn: number;
  first: number;
  winners: number[];
  over: boolean;
};

export interface Variant {
  deck: number[];
  start: number; // số lá chia đầu ván
  cards: number; // số lá cuối ván, mỗi vòng tố thêm 1 lá
  strength: (hand: number[]) => number[];
  /** Ghế được nói trước trong vòng. */
  opener: (s: State) => number;
}

export const RAISES = [1, 2, 5];
export const MAX_RAISES = 3;

export const toCall = (s: State) => Math.max(...s.bets) - s.bets[s.turn]!;

export function betting(v: Variant) {
  const nextSeat = (s: State, from: number) => {
    let seat = from;
    do seat = (seat + 1) % s.hands.length;
    while (s.folded[seat]);
    return seat;
  };

  function deal(count: number, deck: number[] = v.deck, first = 0, scores = Array<number>(count).fill(0)): State {
    const hands = Array.from({ length: count }, (_, p) => deck.slice(p * v.start, (p + 1) * v.start));
    const s: State = {
      hands, deck: deck.slice(count * v.start),
      folded: hands.map(() => false), acted: hands.map(() => false), bets: hands.map(() => 0),
      pot: count, raises: 0, round: 1, scores: scores.map((n) => n - 1), // mỗi người góp 1 điểm sàn
      turn: first, first, winners: [], over: false,
    };
    return { ...s, turn: v.opener(s) };
  }

  function finish(s: State): State {
    const alive = s.hands.flatMap((_, p) => (s.folded[p] ? [] : [p]));
    const best = alive.map((p) => v.strength(s.hands[p]!)).sort(compareKeys).at(-1)!;
    const winners = alive.length === 1 ? alive : alive.filter((p) => compareKeys(v.strength(s.hands[p]!), best) === 0);
    // Hoà thì chia đều, lẻ cho người đứng trước.
    const share = Math.floor(s.pot / winners.length);
    const scores = s.scores.map((n, p) =>
      winners.includes(p) ? n + share + (p === winners[0] ? s.pot - share * winners.length : 0) : n);
    return { ...s, scores, winners, turn: winners[0]!, over: true };
  }

  /** Sau một nước: còn một người thì tính, đủ vòng thì chia thêm lá, chưa thì sang người kế. */
  function advance(s: State): State {
    const top = Math.max(...s.bets);
    if (s.folded.filter((f) => !f).length === 1) return finish(s);
    if (!s.hands.every((_, p) => s.folded[p] || (s.acted[p] && s.bets[p] === top))) return { ...s, turn: nextSeat(s, s.turn) };
    if (s.hands[s.turn]!.length >= v.cards) return finish(s);
    let at = 0;
    const hands = s.hands.map((h, p) => (s.folded[p] ? h : [...h, s.deck[at++]!]));
    const next: State = {
      ...s, hands, deck: s.deck.slice(at), round: s.round + 1, raises: 0,
      acted: hands.map(() => false), bets: hands.map(() => 0),
    };
    return { ...next, turn: v.opener(next) };
  }

  const put = (s: State, amount: number, raised: boolean): State => {
    const seat = s.turn;
    return advance({
      ...s,
      pot: s.pot + amount,
      scores: s.scores.map((n, p) => (p === seat ? n - amount : n)),
      bets: s.bets.map((b, p) => (p === seat ? b + amount : b)),
      // Có người tố thì mọi người khác phải nói lại.
      acted: s.acted.map((a, p) => p === seat || (!raised && a)),
      raises: s.raises + (raised ? 1 : 0),
    });
  };

  return {
    deal,
    call: (s: State) => (s.over ? s : put(s, toCall(s), false)),
    raise: (s: State, by: number) =>
      s.over || s.raises >= MAX_RAISES || !RAISES.includes(by) ? s : put(s, toCall(s) + by, true),
    fold: (s: State) => (s.over ? s : advance({ ...s, folded: s.folded.map((f, p) => f || p === s.turn) })),
  };
}

/** Che lá úp của người khác; `down` cho biết lá thứ i có úp không. Chỉ lật khi so bài (còn từ hai người). */
export function veil(s: State, seat: number | null, down: (index: number) => boolean): State {
  const showdown = s.over && s.folded.filter((f) => !f).length > 1;
  return {
    ...s,
    deck: s.deck.map((_, i) => -1 - i),
    hands: s.hands.map((h, p) => (p === seat || (showdown && !s.folded[p]) ? h : h.map((c, i) => (down(i) ? -1 - i : c)))),
  };
}
