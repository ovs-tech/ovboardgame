// Cảnh của từng lá tranh, tự sinh theo số lá. Giao diện vẽ từ đây, máy cũng đọc từ đây để biết trong tranh có gì.
export const THINGS = ['moon', 'star', 'cloud', 'fish', 'house', 'boat', 'key', 'tree', 'mountain', 'ladder', 'door', 'kite',
  'vit', 'coc', 'lon', 'trau', 'ga', 'raven', 'fox', 'bear', 'angel', 'piper', 'crown', 'gem', 'bom', 'soi', 'xengua', 'ongngam',
  'co', 'thung', 'com', 'tra', 'gom', 'cung', 'motcot', 'thapcham', 'phoHoi', 'coloa', 'wild', 'cupid', 'seer'] as const;
export type Thing = (typeof THINGS)[number];
export const SKIES = [['#1b2a5b', '#7b6fb3'], ['#f4a261', '#e76f51'], ['#8ecae6', '#e9f5db'], ['#2d0b3a', '#c2477f'], ['#0b3d3a', '#68b0ab'], ['#ffd6a5', '#bde0fe']] as const;
export const GROUNDS = ['#3a5a40', '#6d597a', '#b08968', '#1d3557', '#9c6644', '#e9edc9'] as const;

export interface Scene {
  top: string;
  bottom: string;
  sky: number; // chỉ số trong SKIES
  horizon: number;
  ground: string;
  swell: number; // độ cong của lớp trời thứ hai
  sun: { x: number; y: number; r: number };
  hill: { x: number; y: number };
  things: { thing: Thing; size: number; x: number; y: number; turn: number }[];
}

/** Bộ sinh số giả theo lá, để mỗi lá luôn ra một tranh. Thứ tự gọi `rand` là một phần của tranh. */
export function scene(card: number): Scene {
  let seed = card * 2654435761 % 2147483647 || 1;
  const rand = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
  const sky = rand(SKIES.length);
  const [top, bottom] = SKIES[sky]!;
  const horizon = 80 + rand(40);
  const ground = GROUNDS[rand(GROUNDS.length)]!;
  const swell = rand(30);
  const sun = { x: 15 + rand(70), y: 15 + rand(30), r: 6 + rand(12) };
  const hill = { x: 20 + rand(60), y: horizon - 30 + rand(60) };
  const things = [0, 1, 2, 3].map((i) => {
    const size = i === 0 ? 46 + rand(16) : 22 + rand(14);
    const x = i === 0 ? 30 + rand(40) : 12 + rand(76);
    const y = i === 0 ? horizon - 8 + rand(20) : 20 + rand(110);
    const thing = THINGS[rand(THINGS.length)]!;
    return { thing, size, x, y, turn: rand(31) - 15 };
  });
  return { top, bottom, sky, horizon, ground, swell, sun, hill, things };
}
