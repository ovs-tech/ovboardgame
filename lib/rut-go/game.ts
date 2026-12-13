import { openView, turnGame } from '../turn-game.ts';
import { newGame, pull, type State } from './rules.ts';

export const RutGo = turnGame<State>('rut-go', (n, random) => newGame(n, random.D6(1)[0]!), {
  pull: (s, _, y: number, x: number, rough: number) => pull(s, y, x, rough),
}, { view: openView });
