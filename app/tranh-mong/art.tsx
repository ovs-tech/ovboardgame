// Tranh tự sinh từ số lá: nền trời, đất và vài hình vẽ tay đặt ngẫu nhiên nhưng cố định theo lá.
import { tr } from '../../lib/i18n';
import { scene } from '../../lib/tranh-mong/scene';
import { art } from '../card-art';

export function Art({ card }: { card: number }) {
  const { top, bottom, horizon, ground, swell, sun, hill, things } = scene(card);
  return (
    <svg viewBox="0 0 100 140" aria-label={tr('Tranh số {0}', card + 1)}>
      <rect width="100" height="140" fill={top} />
      {/* Trời in hai lớp mảng phẳng. */}
      <path d={`M0 ${horizon - 40} Q 50 ${horizon - 55 + swell} 100 ${horizon - 40} V140 H0Z`} fill={bottom} />
      <circle cx={sun.x} cy={sun.y} r={sun.r} fill="#f6e9c9" />
      <path d={`M0 ${horizon} Q ${hill.x} ${hill.y} 100 ${horizon} V140 H0Z`} fill={ground} stroke="#22160f" strokeWidth="1.5" />
      {things.map(({ thing, size, x, y, turn }, i) => (
        <g key={i} transform={`rotate(${turn} ${x} ${y}) translate(${x - size / 2} ${y - size * .8}) scale(${size / 48})`}>
          {art(thing)}
        </g>
      ))}
    </svg>
  );
}
