import { turnBrain } from '../bot.ts';
import type { BotMove } from '../bot.ts';
import { CHE, COM, trayScore, type State } from './rules.ts';

export function bot(s: State): BotMove {
  const tray = s.trays[s.turn]!;
  const value = (d: number) => trayScore([...tray, d]) - trayScore(tray) + (d === CHE ? 2 : d === COM ? 1.5 : 0);
  return ['pick', [...s.hands[s.turn]!].sort((a, b) => value(b) - value(a))[0]!];
}

export const brain = turnBrain(bot);
