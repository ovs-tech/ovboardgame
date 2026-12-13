import { turnGame } from '../turn-game.ts';
import * as rules from './rules.ts';

// Tên có "v2": cấu trúc State đã đổi, không đọc ván lưu theo bản cũ.
export const MaSoi = turnGame<rules.State>('ma-soi-v2', (n) => rules.create(n), {
  deal: (s, random, config: rules.Config) => rules.deal(s, config, random.Shuffle),
  reconfigure: (s) => rules.reconfigure(s),
  seen: (s) => rules.seen(s),
  act: (s, _, args: number[]) => rules.act(s, args),
  shoot: (s, _, target: number) => rules.shoot(s, target),
  elect: (s, _, seat: number) => rules.elect(s, seat),
  startVote: (s) => rules.startVote(s),
  vote: (s, _, target: number | null) => rules.vote(s, target),
  sleep: (s) => rules.sleep(s),
});
