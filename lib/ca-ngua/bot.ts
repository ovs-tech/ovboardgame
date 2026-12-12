import { current, legalMoves, STAIR, YARD, type Move, type State } from './rules.ts';

// Ưu tiên lên thang, đá ngựa, ra quân, rồi đẩy con đi xa nhất.
const value = (m: Move) => (m.to > STAIR ? 300 : 0) + (m.kick ? 200 : 0) + (m.from === YARD ? 100 : 0) + m.to % STAIR;

export function bot(s: State): number | null {
  if (current(s) === undefined) return null;
  return legalMoves(s).sort((a, b) => value(b) - value(a))[0]?.horse ?? null;
}
