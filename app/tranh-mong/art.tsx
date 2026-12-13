// Tranh tự sinh từ số lá: nền trời, đất và vài hình đặt ngẫu nhiên nhưng cố định theo lá.
const THINGS = '🌙 ⭐ ☁️ 🌈 🔥 🌊 🏔️ 🌳 🌵 🌻 🍄 🐘 🐋 🦊 🦉 🐢 🦋 🐉 🐈 🐟 🏠 🏰 ⛵ 🚂 🎈 🔑 🕰️ 📚 🌉 🚪 🔔 🎻 ☂️ 👑 💎 🕯️ 🎐 🎭 👁️ ✋ 👣 🧸 ✉️ ⚓ 🗝️ 🍎 🦢 🐎'.split(' ');
const SKIES = [['#1b2a5b', '#7b6fb3'], ['#f4a261', '#e76f51'], ['#8ecae6', '#e9f5db'], ['#2d0b3a', '#c2477f'], ['#0b3d3a', '#68b0ab'], ['#ffd6a5', '#bde0fe']];
const GROUNDS = ['#3a5a40', '#6d597a', '#b08968', '#1d3557', '#9c6644', '#e9edc9'];

export function Art({ card }: { card: number }) {
  // Bộ sinh số giả theo lá, để mỗi lá luôn ra một tranh.
  let seed = card * 2654435761 % 2147483647 || 1;
  const rand = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
  const [top, bottom] = SKIES[rand(SKIES.length)]!;
  const horizon = 80 + rand(40);
  const ground = GROUNDS[rand(GROUNDS.length)]!;
  const id = `sky${card}`;
  return (
    <svg viewBox="0 0 100 140" aria-label={`Tranh số ${card + 1}`}>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={bottom} /></linearGradient>
      <rect width="100" height="140" fill={`url(#${id})`} />
      <circle cx={15 + rand(70)} cy={15 + rand(30)} r={6 + rand(12)} fill="#fff8" />
      <path d={`M0 ${horizon} Q ${20 + rand(60)} ${horizon - 30 + rand(60)} 100 ${horizon} V140 H0Z`} fill={ground} />
      {[0, 1, 2, 3].map((i) => {
        const size = i === 0 ? 38 + rand(14) : 14 + rand(16);
        const x = i === 0 ? 30 + rand(40) : 12 + rand(76);
        const y = i === 0 ? horizon - 8 + rand(20) : 20 + rand(110);
        return <text key={i} x={x} y={y} fontSize={size} textAnchor="middle" transform={`rotate(${rand(31) - 15} ${x} ${y})`}>{THINGS[rand(THINGS.length)]}</text>;
      })}
    </svg>
  );
}
