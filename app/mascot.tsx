// Linh vật chibi vẽ tay (gà, chó, ngựa): một khung người chung, đổi đầu theo con và đổi tay, mặt theo dáng.
// Chỉ dùng thuộc tính SVG, không dùng class hay biến CSS, để tấm thẻ xuất thành ảnh vẫn y nguyên.
import type { Mascot, Pose } from '../lib/result/quips';

const INK = '#22160f';

const COAT: Record<Mascot, { fur: string; light: string; dark: string }> = {
  ga: { fur: '#ffd95a', light: '#fff0b0', dark: '#e8a92c' },
  cho: { fur: '#d99a55', light: '#f8e3c0', dark: '#8a5530' },
  ngua: { fur: '#b5714a', light: '#f0cba5', dark: '#3b2418' },
};

type XY = [number, number];
/** Hai bàn tay của từng dáng, tính từ cổ (0, 0). */
const HANDS: Record<Pose, [XY, XY]> = {
  nhay: [[-118, -28], [118, -28]],
  ngau: [[-62, 88], [112, -6]],
  khoc: [[-52, -4], [52, -4]],
  nam: [[-105, 20], [105, 70]],
  le: [[-58, -18], [112, 8]],
  cuoi: [[-22, 72], [30, 72]],
};

const P = (d: string, fill = 'none', w = 5) => <path d={d} fill={fill} stroke={INK} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />;
const C = (cx: number, cy: number, r: number, fill: string, w = 5) => <circle cx={cx} cy={cy} r={r} fill={fill} stroke={w ? INK : 'none'} strokeWidth={w} />;

/** Tay chân: nét mực dày lót dưới nét màu mỏng hơn. */
const limb = (d: string, fill: string) => (
  <>
    <path d={d} fill="none" stroke={INK} strokeWidth="36" strokeLinecap="round" />
    <path d={d} fill="none" stroke={fill} strokeWidth="26" strokeLinecap="round" />
  </>
);

const star = (x: number, y: number, s: number, fill = '#ffcf4a') => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>{P('M0 -14L4 -4L15 -4L6 3L9 14L0 7L-9 14L-6 3L-15 -4L-4 -4Z', fill, 3)}</g>
);

function Back({ pose }: { pose: Pose }) {
  if (pose === 'khoc') return <ellipse cx="0" cy="146" rx="140" ry="16" fill="#9fd0ef" />;
  if (pose === 'nam') {
    return (
      <>
        {/* Vũng bùn, đúng nghĩa "chia bùn". */}
        {P('M-168 112C-190 84 -120 78 -90 92C-60 70 40 74 70 90C130 76 190 100 164 122C196 146 110 168 60 152C20 176 -80 170 -100 152C-160 164 -196 136 -168 112Z', '#8a5a34')}
        {C(-168, 66, 9, '#8a5a34', 4)}{C(172, 62, 13, '#8a5a34', 4)}{C(150, 30, 6, '#8a5a34', 3)}
      </>
    );
  }
  return <ellipse cx="0" cy="146" rx="100" ry="13" fill="#0000001f" />;
}

function Head({ mascot }: { mascot: Mascot }) {
  const { fur, light, dark } = COAT[mascot];
  if (mascot === 'ga') {
    return (
      <>
        {P('M-42 -138C-58 -180 -14 -184 -14 -156C-12 -196 36 -194 28 -154C52 -176 74 -148 46 -132Z', '#e0443a')}
        {C(0, -70, 86, fur)}
        {P('M-8 -158Q-2 -142 12 -148', 'none', 3)}
      </>
    );
  }
  if (mascot === 'cho') {
    return (
      <>
        {C(0, -70, 86, fur)}
        {P('M-60 -136C-108 -158 -132 -80 -104 -38C-82 -20 -66 -56 -62 -96Z', dark)}
        {P('M60 -136C108 -158 132 -80 104 -38C82 -20 66 -56 62 -96Z', dark)}
        <ellipse cx="0" cy="-30" rx="48" ry="34" fill={light} />
      </>
    );
  }
  return (
    <>
      {P('M-64 -122L-74 -190L-24 -150Z', fur)}
      {P('M64 -122L74 -190L24 -150Z', fur)}
      {C(0, -72, 84, fur)}
      {/* Bờm: chỏm trước trán và dải bên má. */}
      {P('M-30 -150C-6 -184 46 -172 40 -136C24 -150 16 -124 6 -112C4 -134 -14 -126 -30 -150Z', dark)}
      {P('M62 -130C106 -110 108 -50 92 -14C90 -40 74 -34 70 -20C76 -60 78 -90 62 -130Z', dark)}
      <ellipse cx="0" cy="-22" rx="54" ry="36" fill={light} stroke={INK} strokeWidth="4" />
      {C(-24, -34, 4, INK, 0)}{C(24, -34, 4, INK, 0)}
    </>
  );
}

/** Mắt: vẽ quanh (±34, -82). */
function Eyes({ pose }: { pose: Pose }) {
  const open = (x: number) => (
    <g key={x}>
      <ellipse cx={x} cy={-82} rx="12" ry="16" fill={INK} />
      {C(x + 4, -89, 5, '#fff', 0)}
    </g>
  );
  if (pose === 'nhay') return <>{P('M-48 -78Q-34 -102 -20 -78', 'none', 7)}{P('M20 -78Q34 -102 48 -78', 'none', 7)}</>;
  if (pose === 'ngau') {
    return (
      <>
        {P('M-64 -100H-6L-12 -74Q-32 -58 -52 -72Z', INK)}
        {P('M6 -100H64L52 -72Q32 -58 12 -74Z', INK)}
        {P('M-6 -96H6M-64 -98L-84 -92M64 -98L84 -92', 'none', 5)}
        <path d="M-50 -92L-38 -76M22 -92L34 -76" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      </>
    );
  }
  if (pose === 'khoc') {
    return (
      <>
        {P('M-50 -84Q-34 -70 -18 -84', 'none', 7)}{P('M18 -84Q34 -70 50 -84', 'none', 7)}
        {P('M-52 -104L-22 -112M52 -104L22 -112', 'none', 5)}
      </>
    );
  }
  if (pose === 'nam') return <>{P('M-48 -96L-22 -72M-22 -96L-48 -72M22 -96L48 -72M48 -96L22 -72', 'none', 7)}</>;
  if (pose === 'le') return <>{open(-34)}{P('M20 -80Q34 -96 48 -80', 'none', 7)}</>;
  return <>{P('M-50 -96L-22 -82L-50 -70M50 -96L22 -82L50 -70', 'none', 7)}</>;
}

/** Mỏ gà, hoặc mũi và miệng của chó, ngựa. */
function Mouth({ mascot, pose }: { mascot: Mascot; pose: Pose }) {
  const wide = pose === 'nhay' || pose === 'cuoi' || pose === 'khoc';
  const tongue = pose === 'le' || pose === 'nam';
  if (mascot === 'ga') {
    return (
      <>
        {wide && P('M-20 -46Q0 4 20 -46Z', '#b8452c', 4)}
        {tongue && P('M-10 -40Q-14 2 6 0Q22 -4 12 -40Z', '#ff7f8a', 4)}
        {P(wide ? 'M-30 -52Q0 -84 30 -52Q0 -38 -30 -52Z' : 'M-28 -54Q0 -78 28 -54Q0 -18 -28 -54Z', '#f5891f')}
        {!wide && P('M-24 -52Q0 -42 24 -52', 'none', 3)}
        {P('M-12 -26Q-24 2 -4 6Q6 -6 4 -26', wide || tongue ? 'none' : '#e0443a', wide || tongue ? 0 : 4)}
      </>
    );
  }
  const y = mascot === 'ngua' ? 8 : 0;
  return (
    <g transform={`translate(0 ${y})`}>
      {mascot === 'cho' && <ellipse cx="0" cy="-48" rx="15" ry="11" fill={INK} />}
      {wide ? P('M-28 -28Q0 -22 28 -28Q22 14 0 14Q-22 14 -28 -28Z', '#8c2f2a') : pose === 'ngau' ? P('M-18 -18Q6 -4 28 -26', 'none', 5) : P('M-24 -24Q-12 -10 0 -24Q12 -10 24 -24', 'none', 5)}
      {(wide || tongue) && P(tongue ? 'M-11 -17Q-16 22 4 22Q22 20 14 -17Z' : 'M-14 6Q0 -12 14 6Q0 18 -14 6Z', '#ff7f8a', 4)}
    </g>
  );
}

function Extras({ pose }: { pose: Pose }) {
  if (pose === 'nhay') {
    return (
      <>
        {star(-150, -120, 1.5)}{star(146, -146, 1.1)}{star(158, 56, .9)}
        {[[-132, -176, '#c8402f'], [-108, 56, '#35619c'], [112, -96, '#3c7a4b'], [-160, -40, '#7a4a86'], [96, -190, '#27737a'], [146, -44, '#c8402f']].map(([x, y, c], i) => (
          <rect key={i} x={x} y={y} width="12" height="20" rx="3" fill={c as string} transform={`rotate(${i * 47} ${x} ${y})`} />
        ))}
      </>
    );
  }
  if (pose === 'ngau') {
    return (
      <>
        {P('M-46 -150L-54 -206L-20 -176L0 -212L20 -176L54 -206L46 -150Z', '#ffcf4a')}
        {C(0, -170, 8, '#c8402f', 3)}
        {/* Cúp giơ cao. */}
        <g transform="translate(116 -44)">
          {P('M-26 -30H26Q24 14 0 16Q-24 14 -26 -30ZM-26 -22Q-46 -22 -34 -2L-18 4M26 -22Q46 -22 34 -2L18 4', '#ffcf4a')}
          {P('M-6 16H6V30H18V40H-18V30H-6Z', '#e8a92c')}
        </g>
        {star(-140, -130, 1.2)}
      </>
    );
  }
  if (pose === 'khoc') {
    return (
      <>
        {P('M-46 -68C-60 -30 -86 20 -70 60C-56 80 -34 62 -44 38C-54 10 -40 -34 -28 -68Z', '#9fd0ef', 4)}
        {P('M46 -68C60 -30 86 20 70 60C56 80 34 62 44 38C54 10 40 -34 28 -68Z', '#9fd0ef', 4)}
      </>
    );
  }
  if (pose === 'le') {
    return <text x="112" y="-112" fontSize="46" fontWeight="800" fill={INK} textAnchor="middle" transform="rotate(12 112 -112)">lêu lêu</text>;
  }
  if (pose === 'cuoi') {
    return (
      <g fontWeight="800" fill={INK} textAnchor="middle">
        <text x="-132" y="-128" fontSize="48" transform="rotate(-18 -132 -128)">HA</text>
        <text x="130" y="-148" fontSize="40" transform="rotate(16 130 -148)">HA</text>
        <text x="146" y="-52" fontSize="30" transform="rotate(10 146 -52)">ha</text>
      </g>
    );
  }
  return <>{star(-128, -138, 1)}{star(-60, -184, .8)}{star(10, -196, 1.1)}</>;
}

/** Hình một linh vật, gốc toạ độ ở cổ; khung vẽ khoảng 380 × 380 (x ±190, y -220..170). */
export function MascotArt({ mascot, pose }: { mascot: Mascot; pose: Pose }) {
  const { fur, light, dark } = COAT[mascot];
  const [l, r] = HANDS[pose];
  const feet = mascot === 'ga' ? '#f5891f' : mascot === 'ngua' ? dark : fur;
  const jump = pose === 'nhay';
  const legs = jump ? ['M-30 76L-72 116', 'M30 76L72 116'] : ['M-32 80L-40 128', 'M32 80L40 128'];
  const lean = pose === 'nam' ? 'rotate(-78) translate(-20 -6) scale(.92)' : pose === 'cuoi' ? 'rotate(-12)' : jump ? 'translate(0 -12)' : undefined;
  return (
    <g>
      <Back pose={pose} />
      <g transform={lean}>
        {mascot === 'ngua' && P('M46 72C110 56 128 100 108 134C104 108 82 112 80 122C78 96 62 92 44 94Z', dark)}
        {mascot === 'cho' && limb('M42 82Q88 82 92 42', fur)}
        {mascot === 'ga' && P('M44 66L106 40L90 66L112 74L84 86L102 104L46 96Z', dark)}
        {limb(legs[0]!, feet)}{limb(legs[1]!, feet)}
        {P('M-48 4C-72 40 -66 104 0 106C66 104 72 40 48 4Z', fur)}
        <ellipse cx="0" cy="66" rx="32" ry="30" fill={light} />
        <Head mascot={mascot} />
        <ellipse cx="-60" cy="-48" rx="16" ry="10" fill="#ff8d80" opacity=".75" />
        <ellipse cx="60" cy="-48" rx="16" ry="10" fill="#ff8d80" opacity=".75" />
        <Eyes pose={pose} />
        <Mouth mascot={mascot} pose={pose} />
        <Extras pose={pose} />
        {/* Tay vẽ sau cùng để che được mặt khi khóc, lêu lêu. */}
        {limb(`M-42 34Q${(l[0] - 42) / 2 - 18} ${(l[1] + 34) / 2 + 14} ${l[0]} ${l[1]}`, fur)}
        {limb(`M42 34Q${(r[0] + 42) / 2 + 18} ${(r[1] + 34) / 2 + 14} ${r[0]} ${r[1]}`, fur)}
        {[l, r].map(([x, y], i) => <g key={i}>{C(x, y, 17, mascot === 'ngua' ? dark : light)}</g>)}
      </g>
    </g>
  );
}
