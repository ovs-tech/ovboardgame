// Toạ độ trên lưới 15x15.
import { GATE, STAIR, YARD, globalCell, type Color } from './rules.ts';

export type Cell = readonly [number, number];

// Một phần tư đường đua (nhánh trái), xoay 90° để ra ba phần còn lại.
const QUARTER: Cell[] = [
  [0, 6], [1, 6], [2, 6], [3, 6], [4, 6], [5, 6], [6, 6],
  [6, 5], [6, 4], [6, 3], [6, 2], [6, 1], [6, 0], [7, 0],
];
export const rotate = ([x, y]: Cell, times: number): Cell =>
  times === 0 ? [x, y] : rotate([14 - y, x], times - 1);

export const TRACK_CELLS: Cell[] = [0, 1, 2, 3].flatMap((q) => QUARTER.map((c) => rotate(c, q)));

/** Bậc thang 1..6 của một màu, đi từ cửa chuồng vào giữa. */
export const stairCell = (color: Color, step: number): Cell => rotate([step, 7], color);

const YARD_SLOTS: Cell[] = [[1.5, 1.5], [3.5, 1.5], [1.5, 3.5], [3.5, 3.5]];
export const yardCell = (color: Color, horse: number): Cell => rotate(YARD_SLOTS[horse]!, color);

export function horseCell(color: Color, horse: number, pos: number): Cell {
  if (pos === YARD) return yardCell(color, horse);
  if (pos > GATE) return stairCell(color, pos - STAIR);
  return TRACK_CELLS[globalCell(color, pos)]!;
}
