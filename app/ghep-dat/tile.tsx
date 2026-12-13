// Vẽ một mảnh đất trong ô 100×100 (chưa xoay).
import { TILES } from '../../lib/ghep-dat/tiles';

// Điểm giữa và góc theo cạnh: 0 bắc, 1 đông, 2 nam, 3 tây.
const MID = [[50, 0], [100, 50], [50, 100], [0, 50]] as const;
const CORNER = [[0, 0], [100, 0], [100, 100], [0, 100]] as const;

function cityPath(sides: number[]) {
  if (sides.length === 4) return 'M0 0H100V100H0Z';
  // Đi theo chiều kim đồng hồ: cạnh thuộc thành thì men mép, cạnh còn lại thì lõm vào.
  const inside = (d: number) => sides.includes(d % 4);
  const first = [0, 1, 2, 3].find((d) => inside(d) && !inside(d + 3))!;
  let path = `M${CORNER[first]}`;
  let d = first;
  while (inside(d)) path += `L${CORNER[(++d) % 4]}`;
  // Một đường cong lõm quay về góc đầu; thành thông hai cạnh đối thì cong hai phía.
  if (sides.length === 2 && (sides[1]! - sides[0]!) === 2) {
    const [a, b] = [sides[0]!, sides[1]!];
    return `M${CORNER[a]}L${CORNER[a + 1]}Q50 50 ${CORNER[b]}L${CORNER[(b + 1) % 4]}Q50 50 ${CORNER[a]}Z`;
  }
  return `${path}Q50 50 ${CORNER[first]}Z`;
}

/** Vị trí cắm người của một vùng (trong mảnh chưa xoay). */
export function anchor(tile: number, kind: 'c' | 'r' | 'f' | 'm', i: number): [number, number] {
  const t = TILES[tile]!;
  const average = (points: (readonly [number, number])[], pull: number): [number, number] => {
    const x = points.reduce((n, p) => n + p[0], 0) / points.length;
    const y = points.reduce((n, p) => n + p[1], 0) / points.length;
    return [50 + (x - 50) * pull, 50 + (y - 50) * pull];
  };
  if (kind === 'm') return [50, 45];
  if (kind === 'c') return average(t.cities[i]!.map((d) => MID[d]!), t.cities[i]!.length > 1 ? 0.5 : 0.75);
  if (kind === 'r') return average(t.roads[i]!.map((d) => MID[d]!), t.roads[i]!.length > 1 ? 0.55 : 0.6);
  const HALF = [[28, 0], [72, 0], [100, 28], [100, 72], [72, 100], [28, 100], [0, 72], [0, 28]] as const;
  const points = t.farms[i]!.at.map((h) => HALF[h]!);
  const [x, y] = average(points, 0.72);
  // Ruộng bao quanh tu viện hay ôm cả mảnh thì đẩy ra góc cho khỏi chồng lên nhau.
  return Math.hypot(x - 50, y - 50) < 12 ? [20, 80] : [x, y];
}

export function TileArt({ tile }: { tile: number }) {
  const t = TILES[tile]!;
  return (
    <g>
      <rect width={100} height={100} fill="#8cbf5f" />
      {t.roads.map((road, i) => {
        const d = road.length === 2 ? `M${MID[road[0]!]}Q50 50 ${MID[road[1]!]}` : `M${MID[road[0]!]}L50 50`;
        return (
          <g key={i} fill="none">
            <path d={d} stroke="#7a6a4f" strokeWidth={13} />
            <path d={d} stroke="#fff6df" strokeWidth={8} />
          </g>
        );
      })}
      {t.roads.length > 2 && <circle cx={50} cy={50} r={11} fill="#7a6a4f" />}
      {t.cities.map((city, i) => (
        <g key={i}>
          <path d={cityPath(city)} fill="#c58b55" stroke="#6b4423" strokeWidth={2} />
          {t.shield === i && <path d="M0 0h13v9l-6.5 7L0 9Z" fill="#35619c" stroke="#fff" transform={`translate(${MID[city[0]!]![0] * 0.6 + 20 - 6} ${MID[city[0]!]![1] * 0.6 + 8})`} />}
        </g>
      ))}
      {t.cloister && <path d="M36 62V42l14-13 14 13v20Z" fill="#b83b3f" stroke="#fff" strokeWidth={2} />}
      <rect width={100} height={100} fill="none" stroke="#0004" />
    </g>
  );
}
