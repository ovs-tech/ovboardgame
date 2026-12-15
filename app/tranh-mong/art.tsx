// Tranh tự sinh từ số lá: nền trời, đất và vài hình vẽ tay đặt ngẫu nhiên nhưng cố định theo lá.
import { tr } from '../../lib/i18n';
import { art, type GlyphName } from '../card-art';
const THINGS: GlyphName[] = ['moon', 'star', 'cloud', 'fish', 'house', 'boat', 'key', 'tree', 'mountain', 'ladder', 'door', 'kite',
  'vit', 'coc', 'lon', 'trau', 'ga', 'raven', 'fox', 'bear', 'angel', 'piper', 'crown', 'gem', 'bom', 'soi', 'xengua', 'ongngam',
  'co', 'thung', 'com', 'tra', 'gom', 'cung', 'motcot', 'thapcham', 'phoHoi', 'coloa', 'wild', 'cupid', 'seer'];
const SKIES = [['#1b2a5b', '#7b6fb3'], ['#f4a261', '#e76f51'], ['#8ecae6', '#e9f5db'], ['#2d0b3a', '#c2477f'], ['#0b3d3a', '#68b0ab'], ['#ffd6a5', '#bde0fe']];
const GROUNDS = ['#3a5a40', '#6d597a', '#b08968', '#1d3557', '#9c6644', '#e9edc9'];

export function Art({ card }: { card: number }) {
  // Bộ sinh số giả theo lá, để mỗi lá luôn ra một tranh.
  let seed = card * 2654435761 % 2147483647 || 1;
  const rand = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
  const [top, bottom] = SKIES[rand(SKIES.length)]!;
  const horizon = 80 + rand(40);
  const ground = GROUNDS[rand(GROUNDS.length)]!;
  return (
    <svg viewBox="0 0 100 140" aria-label={tr('Tranh số {0}', card + 1)}>
      <rect width="100" height="140" fill={top} />
      {/* Trời in hai lớp mảng phẳng. */}
      <path d={`M0 ${horizon - 40} Q 50 ${horizon - 55 + rand(30)} 100 ${horizon - 40} V140 H0Z`} fill={bottom} />
      <circle cx={15 + rand(70)} cy={15 + rand(30)} r={6 + rand(12)} fill="#f6e9c9" />
      <path d={`M0 ${horizon} Q ${20 + rand(60)} ${horizon - 30 + rand(60)} 100 ${horizon} V140 H0Z`} fill={ground} stroke="#22160f" strokeWidth="1.5" />
      {[0, 1, 2, 3].map((i) => {
        const size = i === 0 ? 46 + rand(16) : 22 + rand(14);
        const x = i === 0 ? 30 + rand(40) : 12 + rand(76);
        const y = i === 0 ? horizon - 8 + rand(20) : 20 + rand(110);
        const thing = THINGS[rand(THINGS.length)]!;
        return (
          <g key={i} transform={`rotate(${rand(31) - 15} ${x} ${y}) translate(${x - size / 2} ${y - size * .8}) scale(${size / 48})`}>
            {art(thing)}
          </g>
        );
      })}
    </svg>
  );
}
