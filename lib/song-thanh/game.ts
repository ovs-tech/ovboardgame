import { openView, turnGame } from '../turn-game.ts';
import { act, deal, type Action, type State } from './rules.ts';

// Mọi lá đều ngửa nên bàn mở hoàn toàn.
export const SongThanh = turnGame<State>('song-thanh', (_, random) => deal(random.Shuffle), {
  act: (s, random, a: Action) => act(s, random.Shuffle, a),
}, { view: openView });
