import { turnGame } from '../turn-game.ts';
import { clear, fire, newGame, place, randomize, ready, view, type State } from './rules.ts';

// Hai bên xếp thuyền cùng lúc nên các nước xếp đều đi theo ghế và có thể đến chậm một nhịp.
export const BanThuyen = turnGame<State>('ban-thuyen', () => newGame(), {
  place: (s, _, seat: number, ship: number, at: number, vertical: boolean) => place(s, seat, ship, at, vertical),
  clear: (s, _, seat: number) => clear(s, seat),
  randomize: (s, random, seat: number) => randomize(s, seat, random.Shuffle),
  ready: (s, _, seat: number) => ready(s, seat),
  fire: (s, _, at: number) => fire(s, at),
}, { seated: ['place', 'clear', 'randomize', 'ready'], stale: ['place', 'clear', 'randomize', 'ready'], view });
