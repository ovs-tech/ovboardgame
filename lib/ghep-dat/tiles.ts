// 24 kiểu mảnh đất. Cạnh: 0 bắc, 1 đông, 2 nam, 3 tây. Nửa cạnh của ruộng: cạnh d gồm 2d và 2d+1, theo chiều kim đồng hồ.
export interface Farm { at: number[]; cities: number[] }
export interface Tile {
  n: number; // số mảnh trong túi
  cities: number[][];
  roads: number[][];
  farms: Farm[];
  cloister?: boolean;
  shield?: number; // chỉ số thành có cờ
}

const farm = (at: string, cities: number[] = []): Farm => ({ at: [...at].map(Number), cities });
const t = (n: number, cities: number[][], roads: number[][], farms: Farm[], extra: Partial<Tile> = {}): Tile => ({ n, cities, roads, farms, ...extra });

export const TILES: Tile[] = [
  t(2, [], [[2]], [farm('01234567')], { cloister: true }),
  t(4, [], [], [farm('01234567')], { cloister: true }),
  t(1, [[0, 1, 2, 3]], [], [], { shield: 0 }),
  t(4, [[0]], [[1, 3]], [farm('27', [0]), farm('3456')]), // mảnh mở màn là kiểu này
  t(5, [[0]], [], [farm('234567', [0])]),
  t(2, [[1, 3]], [], [farm('01', [0]), farm('45', [0])], { shield: 0 }),
  t(1, [[0, 2]], [], [farm('23', [0]), farm('67', [0])]),
  t(3, [[1], [3]], [], [farm('0145', [0, 1])]),
  t(2, [[1], [2]], [], [farm('0167', [0, 1])]),
  t(3, [[0]], [[1, 2]], [farm('2567', [0]), farm('34')]),
  t(3, [[0]], [[2, 3]], [farm('2347', [0]), farm('56')]),
  t(3, [[0]], [[1], [2], [3]], [farm('27', [0]), farm('34'), farm('56')]),
  t(2, [[0, 3]], [], [farm('2345', [0])], { shield: 0 }),
  t(3, [[0, 3]], [], [farm('2345', [0])]),
  t(2, [[0, 3]], [[1, 2]], [farm('25', [0]), farm('34')], { shield: 0 }),
  t(3, [[0, 3]], [[1, 2]], [farm('25', [0]), farm('34')]),
  t(1, [[0, 1, 3]], [], [farm('45', [0])], { shield: 0 }),
  t(3, [[0, 1, 3]], [], [farm('45', [0])]),
  t(2, [[0, 1, 3]], [[2]], [farm('4', [0]), farm('5', [0])], { shield: 0 }),
  t(1, [[0, 1, 3]], [[2]], [farm('4', [0]), farm('5', [0])]),
  t(8, [], [[0, 2]], [farm('1234'), farm('5670')]),
  t(9, [], [[2, 3]], [farm('56'), farm('701234')]),
  t(4, [], [[1], [2], [3]], [farm('7012'), farm('34'), farm('56')]),
  t(1, [], [[0], [1], [2], [3]], [farm('12'), farm('34'), farm('56'), farm('70')]),
];
export const START = 3;
