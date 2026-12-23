// Bìa hộp vẽ bằng SVG theo lối tranh in mộc bản: mảng màu phẳng, viền mực, giấy điệp. Khung 230×290.
import type { CSSProperties, ReactNode } from 'react';
import { gameInfo } from './games';

const INK = '#22160f', CREAM = '#f6e9c9', RED = '#c8402f', INDIGO = '#23466b', LEAF = '#3c7a4b',
  GOLD = '#e8a92c', PLUM = '#6b3a5e', TEAL = '#1f6e72', PINK = '#e7877a', SKY = '#8fbfc4', NIGHT = '#141f38';

const line = { stroke: INK, strokeWidth: 3.5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const at = (x: number, y: number, r = 0, s = 1) => `translate(${x} ${y}) rotate(${r}) scale(${s})`;

/** Tia toả từ một điểm. */
const Rays = ({ x, y, n = 18, fill, o = 1 }: { x: number; y: number; n?: number; fill: string; o?: number }) => (
  <g fill={fill} opacity={o}>
    {range(n).map((i) => <path key={i} d="M0 0 L-28 -420 L28 -420Z" transform={at(x, y, (i * 360) / n)} />)}
  </g>
);

// Chất bài, tâm ở (0,0), cao chừng 20.
export const SUIT = {
  h: 'M0 9C-4 5-11 1-11-4C-11-11-2-12 0-5C2-12 11-11 11-4C11 1 4 5 0 9Z',
  d: 'M0-11L9 0L0 11L-9 0Z',
  s: 'M0-11C4-6 11-2 11 3C11 9 3 10 1 5L4 11H-4L-1 5C-3 10-11 9-11 3C-11-2-4-6 0-11Z',
  c: 'M-4-5A5 5 0 1 1 4-5C11-8 14 3 6 5C3 5 2 4 1 2L4 11H-4L-1 2C-2 4-3 5-6 5C-14 3-11-8-4-5Z',
};
type S = keyof typeof SUIT;
const Suit = ({ k, x, y, s = 1, fill, r = 0 }: { k: S; x: number; y: number; s?: number; fill?: string; r?: number }) => (
  <path d={SUIT[k]} transform={at(x, y, r, s)} fill={fill ?? (k === 'h' || k === 'd' ? RED : INK)} />
);
/** Lá bài 60×86, tâm ở (0,0). */
const Card = ({ x, y, r = 0, s = 1, rank, suit, back, fill = '#fffaf0', children }: {
  x: number; y: number; r?: number; s?: number; rank?: string; suit?: S; back?: string; fill?: string; children?: ReactNode;
}) => (
  <g transform={at(x, y, r, s)}>
    <rect x="-30" y="-43" width="60" height="86" rx="7" fill={back ?? fill} {...line} />
    {back && <><rect x="-22" y="-35" width="44" height="70" rx="3" fill="none" stroke={CREAM} strokeWidth="2" /><Suit k="d" x={0} y={0} s={1.6} fill={CREAM} /></>}
    {rank && suit && (
      <>
        <text x="-18" y="-20" fontSize="21" textAnchor="middle" fill={suit === 'h' || suit === 'd' ? RED : INK}>{rank}</text>
        <Suit k={suit} x={-18} y={-8} s={0.65} />
        <Suit k={suit} x={6} y={12} s={1.9} />
      </>
    )}
    {children}
  </g>
);

const PIPS: Record<number, [number, number][]> = {
  1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};
const Die = ({ x, y, r = 0, s = 1, n, fill = '#fffaf0', pip = INK }: { x: number; y: number; r?: number; s?: number; n: number; fill?: string; pip?: string }) => (
  <g transform={at(x, y, r, s)}>
    <rect x="-22" y="-22" width="44" height="44" rx="9" fill={fill} {...line} />
    {PIPS[n]!.map(([a, b], i) => <circle key={i} cx={a * 11} cy={b * 11} r={n === 1 ? 7 : 4} fill={n === 1 ? RED : pip} />)}
  </g>
);
/** Quân tốt gỗ. */
const Pawn = ({ x, y, fill, s = 1 }: { x: number; y: number; fill: string; s?: number }) => (
  <g transform={at(x, y, 0, s)}>
    <path d="M-16 24C-14 8-7 4-6-4C-13-8-13-24 0-24C13-24 13-8 6-4C7 4 14 8 16 24Z" fill={fill} {...line} />
  </g>
);

/** Chữ tên hộp: to, viền mực, lệch bóng như in chồng màu. */
function Title({ lines, x = 115, y, size, fill = CREAM, shadow = INK, anchor = 'middle', r = 0, gap = 0.92 }: {
  lines: string[]; x?: number; y: number; size: number; fill?: string; shadow?: string; anchor?: 'start' | 'middle' | 'end'; r?: number; gap?: number;
}) {
  const text = (dx: number, props: object) => (
    <text textAnchor={anchor} fontSize={size} {...props}>
      {lines.map((t, i) => <tspan key={i} x={x + dx} y={y + i * size * gap + dx}>{t}</tspan>)}
    </text>
  );
  return (
    <g transform={`rotate(${r} ${x} ${y})`}>
      {text(3.5, { fill: shadow, stroke: shadow, strokeWidth: 6, strokeLinejoin: 'round' })}
      {text(0, { fill, stroke: INK, strokeWidth: 5, strokeLinejoin: 'round', paintOrder: 'stroke' })}
    </g>
  );
}

const Horse = 'M-38 62C-36 30-30 18-20 4C-34 12-46 16-54 8C-62-2-52-12-42-18C-30-26-22-40-14-48L-16-72L-2-58L10-74L14-52C38-42 46-14 44 14C42 34 38 48 40 62Z';

const ART: Record<string, () => ReactNode> = {
  'ca-ngua': () => (
    <>
      <rect width="230" height="290" fill={RED} /><Rays x={115} y={170} fill="#d9553a" />
      <circle cx="115" cy="170" r="78" fill={GOLD} {...line} />
      <g transform={at(118, 176, -6, 1.12)}>
        <path d={Horse} fill={CREAM} {...line} />
        <path d="M14-52C30-40 30-20 20-6C34-10 40 2 32 14C44 12 46 26 36 34C44 36 44 48 38 52L40 62C38 30 50-30 14-52Z" fill={INK} />
        <circle cx="-22" cy="-26" r="5" fill={INK} /><circle cx="-46" cy="-2" r="3" fill={INK} />
        <path d="M-52 4Q-44 8-36 4M-40-20L-18 2" fill="none" {...line} />
      </g>
      <Die x={45} y={232} r={-18} n={6} /><Die x={186} y={228} r={14} n={1} s={0.8} />
      <Title lines={['CỜ CÁ', 'NGỰA']} y={45} size={44} />
    </>
  ),
  'ti-phu': () => (
    <>
      <rect width="230" height="290" fill={LEAF} />
      <circle cx="178" cy="62" r="34" fill={GOLD} {...line} />
      {[[18, 130, 52, 90, CREAM], [66, 100, 62, 120, PINK], [128, 140, 46, 80, SKY], [170, 120, 50, 100, CREAM]].map(([x, y, w, h, f], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={h} fill={f as string} {...line} />
          <path d={`M${(x as number) - 8} ${y}Q${(x as number) + (w as number) / 2} ${(y as number) - 34} ${(x as number) + (w as number) + 8} ${y}Z`} fill={RED} {...line} />
          {[18, 48].map((dy) => <rect key={dy} x={(x as number) + (w as number) / 2 - 9} y={(y as number) + dy} width="18" height="18" fill={INDIGO} {...line} />)}
        </g>
      ))}
      <path d="M0 220H230V290H0Z" fill={GOLD} {...line} />
      {[[44, 248], [62, 238], [80, 252]].map(([x, y]) => (
        <g key={x}><circle cx={x} cy={y} r="17" fill={CREAM} {...line} /><rect x={x! - 5} y={y! - 5} width="10" height="10" fill="none" {...line} /></g>
      ))}
      <Title lines={['CỜ', 'MUA ĐẤT']} x={16} y={46} size={36} anchor="start" />
    </>
  ),
  'co-vua': () => (
    <>
      <rect width="230" height="290" fill={INDIGO} />
      <g transform="translate(115 205) scale(1 .5) rotate(45)">
        {range(36).map((i) => <rect key={i} x={(i % 6) * 36 - 108} y={Math.floor(i / 6) * 36 - 108} width="36" height="36" fill={(i + Math.floor(i / 6)) % 2 ? INK : CREAM} />)}
      </g>
      <g transform={at(108, 150, 0, 1.3)}>
        <path d={Horse} fill={GOLD} {...line} />
        <circle cx="-20" cy="-28" r="4" fill={INK} />
        <path d="M2-46C24-30 26-4 20 16M-6-32C10-20 12 0 8 14" fill="none" {...line} />
        <path d="M-48 62H50V78H-48Z" fill={GOLD} {...line} />
      </g>
      <Title lines={['CỜ VUA']} y={55} size={52} />
    </>
  ),
  'co-tuong': () => (
    <>
      <rect width="230" height="290" fill="#d99a3d" />
      <g stroke={INK} strokeWidth="1.5" opacity=".55">
        {range(9).map((i) => <path key={i} d={`M${19 + i * 24} 0V290`} />)}
        {range(12).map((i) => <path key={i} d={`M0 ${14 + i * 24}H230`} />)}
      </g>
      <rect y="132" width="230" height="30" fill={SKY} {...line} />
      <path d="M0 147q14-9 29 0t29 0t29 0t29 0t29 0t29 0t29 0t29 0" fill="none" {...line} />
      {[[62, 102, INK, '將'], [152, 214, RED, '帥']].map(([x, y, c, t]) => (
        <g key={t as string} transform={at(x as number, y as number, -8)}>
          <circle cy="7" r="50" fill="#9a6a2a" {...line} /><circle r="50" fill={CREAM} {...line} />
          <circle r="39" fill="none" stroke={c as string} strokeWidth="3" />
          <text y="21" fontSize="58" textAnchor="middle" fill={c as string}>{t}</text>
        </g>
      ))}
      <Title lines={['CỜ', 'TƯỚNG']} x={218} y={46} size={33} anchor="end" fill={RED} shadow={CREAM} />
    </>
  ),
  'tien-len': () => (
    <>
      <rect width="230" height="290" fill={PLUM} /><Rays x={115} y={300} n={24} fill="#7d476d" />
      {['3', '4', '5', '6', '7'].map((r, i) => <Card key={r} x={46 + i * 34} y={168 - i * 12} r={-24 + i * 12} s={1.15} rank={r} suit={(['s', 'c', 'd', 'h', 's'] as S[])[i]} />)}
      <Card x={132} y={204} r={8} s={1.5} rank="2" suit="h" fill={GOLD} />
      <Title lines={['TIẾN', 'LÊN!']} y={48} size={50} r={-7} fill={GOLD} />
    </>
  ),
  'bai-cao': () => (
    <>
      <rect width="230" height="290" fill={TEAL} />
      <text x="115" y="215" fontSize="240" textAnchor="middle" fill="#2a8488">9</text>
      <Card x={62} y={156} r={-20} s={1.45} rank="K" suit="c" />
      <Card x={168} y={156} r={20} s={1.45} rank="Q" suit="d" />
      <Card x={115} y={144} s={1.6} rank="9" suit="h" />
      <Title lines={['BÀI CÀO']} y={257} size={44} />
      <Title lines={['ba lá so nút']} y={42} size={24} fill={GOLD} />
    </>
  ),
  'xi-lat': () => (
    <>
      <rect width="230" height="290" fill={INK} />
      <circle cx="115" cy="108" r="96" fill={RED} />
      <Card x={88} y={116} r={-14} s={1.7} rank="A" suit="s" />
      <Card x={152} y={122} r={12} s={1.7} rank="K" suit="h" />
      <path d="M44 198Q115 150 190 206L176 230Q110 186 56 222Z" fill={CREAM} {...line} />
      <text x="115" y="204" fontSize="22" textAnchor="middle" fill={INK}>đủ 21</text>
      <Title lines={['XÌ LÁT']} y={266} size={54} fill={GOLD} shadow={RED} />
    </>
  ),
  phom: () => (
    <>
      <rect width="230" height="290" fill={LEAF} />
      {range(5).map((i) => <circle key={i} cx="115" cy="160" r={140 - i * 26} fill="none" stroke="#4d9160" strokeWidth="9" />)}
      {['7', '8', '9'].map((r, i) => <Card key={r} x={52 + i * 36} y={128 + i * 8} r={-8 + i * 6} s={1.1} rank={r} suit="h" />)}
      {(['s', 'd', 'c'] as S[]).map((k, i) => <Card key={k} x={106 + i * 36} y={214 - i * 4} r={-6 + i * 8} s={1.1} rank="J" suit={k} />)}
      <Title lines={['PHỎM']} y={62} size={64} />
    </>
  ),
  'mau-binh': () => (
    <>
      <rect width="230" height="290" fill={CREAM} />
      {[[62, INDIGO], [122, RED], [182, INDIGO]].map(([y, c]) => <rect key={y} y={(y as number) - 4} width="230" height="56" fill={c as string} />)}
      {range(3).map((i) => <Card key={i} x={75 + i * 40} y={86} r={-10 + i * 10} s={0.75} rank={'QKA'[i]} suit="s" />)}
      {range(5).map((i) => <Card key={i} x={45 + i * 35} y={146} r={-10 + i * 5} s={0.75} rank={`${i + 5}`} suit="d" />)}
      {range(5).map((i) => <Card key={i} x={45 + i * 35} y={208} r={-10 + i * 5} s={0.75} rank={`${[2, 4, 7, 9, 10][i]}`} suit="c" />)}
      <Title lines={['MẬU BINH']} y={47} size={40} fill={GOLD} />
      <Title lines={['xếp 3 chi']} y={266} size={24} fill={CREAM} />
    </>
  ),
  'cat-te': () => (
    <>
      <rect width="230" height="290" fill={GOLD} />
      {range(6).map((i) => <Card key={i} x={Math.round(115 + Math.sin((i * Math.PI) / 3) * 66)} y={Math.round(164 - Math.cos((i * Math.PI) / 3) * 66)} r={i * 60} s={0.9}
        {...(i === 0 ? { rank: 'A', suit: 'h' as S } : { back: i % 2 ? INDIGO : RED })} />)}
      <circle cx="115" cy="164" r="25" fill={CREAM} {...line} />
      <text x="115" y="175" fontSize="32" textAnchor="middle" fill={INK}>6</text>
      <Title lines={['CÁT TÊ']} y={48} size={46} fill={RED} shadow={CREAM} />
    </>
  ),
  lieng: () => (
    <>
      <rect width="230" height="290" fill="#8d2f3a" />
      {[[44, 236, 6, GOLD], [178, 252, 4, SKY], [192, 214, 3, CREAM]].map(([x, y, n, c]) => range(n as number).map((i) => (
        <g key={`${x}-${i}`}>
          <ellipse cx={x} cy={(y as number) - i * 11 + 12} rx="30" ry="11" fill={c as string} {...line} />
          <ellipse cx={x} cy={(y as number) - i * 11 + 12} rx="17" ry="5" fill="none" stroke={INK} strokeWidth="2" strokeDasharray="6 5" />
        </g>
      )))}
      <Card x={60} y={146} r={-18} s={1.35} rank="J" suit="h" />
      <Card x={114} y={134} r={0} s={1.35} rank="Q" suit="h" />
      <Card x={170} y={146} r={18} s={1.35} rank="K" suit="h" />
      <Title lines={['LIÊNG']} y={62} size={60} fill={GOLD} />
    </>
  ),
  'xi-to': () => (
    <>
      <rect width="230" height="290" fill={INDIGO} />
      <path d="M115 40L250 290H-20Z" fill={CREAM} opacity=".14" />
      {[['10', 40, -16], ['J', 76, -8], ['Q', 114, 0], ['K', 154, 8]].map(([r, x, a], i) => (
        <Card key={r} x={x as number} y={176 + Math.abs(2 - i) * 7} r={a as number} rank={r as string} suit="s" />
      ))}
      <Card x={194} y={166} r={26} s={1.15} back={RED} />
      <path d="M170 92q22-26 36 4l-12 0q-10-14-24-4Z" fill={GOLD} {...line} />
      <Title lines={['XÌ TỐ']} x={18} y={72} size={58} anchor="start" />
      <Title lines={['lá úp, gan lớn']} x={18} y={262} size={22} anchor="start" fill={GOLD} />
    </>
  ),
  'ma-soi': () => (
    <>
      <rect width="230" height="290" fill={NIGHT} />
      <circle cx="115" cy="118" r="88" fill="#f3dc8b" {...line} />
      <path d="M115 72C130 92 140 96 150 100L176 62L180 122C194 150 186 190 160 206L115 238L70 206C44 190 36 150 50 122L54 62L80 100C90 96 100 92 115 72Z" fill={INK} />
      <path d="M72 142L104 156L84 162ZM158 142L126 156L146 162Z" fill={GOLD} />
      <path d="M94 172L115 160L136 172L126 206L115 216L104 206Z" fill="#6a5648" />
      <path d="M104 198L115 193L126 198L115 208Z" fill="#000" />
      <path d="M100 210l5 14l5-9l5 10l5-10l5 9l5-14l-15 9z" fill={CREAM} />
      <path d="M0 236L20 214L32 236L48 206L62 240L86 226L100 252L130 252L150 222L166 242L184 208L198 236L214 216L230 240V290H0Z" fill="#05080f" />
      <Title lines={['MA SÓI']} x={94} y={272} size={43} fill={RED} shadow="#000" />
      {[[24, 30], [200, 40], [34, 186], [206, 170]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.5" fill={CREAM} />)}
    </>
  ),
  'o-an-quan': () => (
    <>
      <rect width="230" height="290" fill="#b9683f" />
      <path d="M62 92H168A58 58 0 0 1 168 208H62A58 58 0 0 1 62 92Z" fill={CREAM} {...line} />
      <path d="M62 92V208M168 92V208M62 150H168M83 92V208M104 92V208M126 92V208M147 92V208" fill="none" {...line} />
      {[[40, 150, 15, LEAF], [190, 150, 15, RED]].map(([x, y, r, c]) => <ellipse key={x} cx={x} cy={y} rx={r} ry={(r as number) * 1.3} fill={c as string} {...line} />)}
      {range(10).flatMap((i) => range(3 + (i % 3)).map((j) => (
        <circle key={`${i}-${j}`} cx={70 + (i % 5) * 21.4 + ((j * 7) % 10)} cy={(i < 5 ? 106 : 164) + j * 8} r="4" fill={[INK, INDIGO, TEAL][j % 3]} />
      )))}
      <path d="M150 260q20-30 50-20" fill="none" {...line} /><circle cx="204" cy="238" r="6" fill={INK} /><circle cx="176" cy="252" r="5" fill={INDIGO} />
      <Title lines={['Ô ĂN', 'QUAN']} x={18} y={44} size={38} anchor="start" />
    </>
  ),
  'lo-to': () => (
    <>
      <rect width="230" height="290" fill={RED} />
      <g transform={at(115, 190, -7)}>
        <rect x="-96" y="-58" width="192" height="116" rx="6" fill={CREAM} {...line} />
        {range(15).map((i) => (
          <g key={i} transform={at(-72 + (i % 5) * 36, -36 + Math.floor(i / 5) * 36)}>
            <rect x="-17" y="-17" width="34" height="34" fill={(i * 7) % 3 ? 'none' : GOLD} stroke={INK} strokeWidth="1.5" />
            <text y="6" fontSize="17" textAnchor="middle" fill={INK}>{[5, 12, 27, 44, 90, 8, 31, 56, 63, 77, 19, 22, 48, 69, 81][i]}</text>
          </g>
        ))}
      </g>
      {[[46, 108, '7', GOLD], [182, 96, '38', SKY]].map(([x, y, n, c]) => (
        <g key={n as string}><circle cx={x} cy={y} r="27" fill={c as string} {...line} /><text x={x} y={(y as number) + 9} fontSize="27" textAnchor="middle" fill={INK}>{n}</text></g>
      ))}
      <Title lines={['LÔ TÔ']} y={58} size={56} fill={GOLD} />
      <Title lines={['Cờ ra con mấy…']} y={272} size={23} />
    </>
  ),
  'rut-go': () => (
    <>
      <rect width="230" height="290" fill={SKY} />
      <path d="M0 262H230V290H0Z" fill={LEAF} {...line} />
      {range(10).map((i) => (
        <g key={i} transform={at(148 + (i > 4 ? (i - 4) * 2.5 : 0), 252 - i * 19, i > 6 ? (i - 6) * 1.8 : 0)}>
          {i % 2
            ? range(3).map((j) => <rect key={j} x={-42 + j * 28} y="-9" width="28" height="19" rx="2" fill={(i + j) % 2 ? '#d9a45a' : '#c48a43'} {...line} />)
            : i === 4 ? <rect x="-112" y="-9" width="84" height="19" rx="2" fill={GOLD} {...line} />
            : <rect x="-42" y="-9" width="84" height="19" rx="2" fill="#e5b96f" {...line} />}
        </g>
      ))}
      <path d="M18 166h-12M22 184l-14 8M22 150l-14-8" {...line} />
      <Title lines={['RÚT', 'GỖ']} x={16} y={50} size={48} anchor="start" />
    </>
  ),
  'sac-mau': () => (
    <>
      <rect width="230" height="290" fill="#e5575b" />
      <path d="M230 0V290H0Z" fill="#4d8fd6" /><path d="M0 0H230L115 145Z" fill="#f2c53d" /><path d="M0 290H230L115 145Z" fill="#4cae6c" />
      <path d="M0 0L230 290M230 0L0 290" {...line} />
      {[[-30, '#e5575b', '+2'], [-10, '#f2c53d', '⇄'], [10, '#4cae6c', '7'], [30, '#4d8fd6', '+4']].map(([a, c, t]) => (
        <g key={t as string} transform={`rotate(${a} 115 300)`}>
          <rect x="84" y="128" width="62" height="92" rx="9" fill={c as string} {...line} />
          <ellipse cx="115" cy="174" rx="22" ry="34" transform="rotate(28 115 174)" fill={CREAM} />
          <text x="115" y="185" fontSize="30" textAnchor="middle" fill={INK}>{t}</text>
        </g>
      ))}
      <Title lines={['BÀI', 'SẮC MÀU']} y={48} size={38} r={-5} />
    </>
  ),
  'bom-hen-gio': () => (
    <>
      <rect width="230" height="290" fill={GOLD} /><Rays x={115} y={180} n={14} fill="#f0bd4a" />
      <path d="M115 180m-104 -20l34-10l-18-36l42 16l6-46l28 36l28-44l10 48l44-28l-14 46l50 4l-38 28l34 34l-48-2l10 46l-40-24l-20 46l-22-42l-36 30l2-44l-48 8l30-30z" fill={RED} {...line} />
      <circle cx="110" cy="188" r="56" fill={INK} />
      <path d="M82 170q8-20 28-24" fill="none" stroke={CREAM} strokeWidth="7" strokeLinecap="round" />
      <rect x="134" y="122" width="30" height="26" rx="4" transform="rotate(40 149 135)" fill={INK} />
      <path d="M160 126C176 106 168 90 192 92" fill="none" {...line} />
      <path d="M192 74l5 12l13-4l-8 12l10 9l-14 1l-1 14l-9-11l-10 9l3-13l-14-5l13-5l-5-13l12 6z" fill={CREAM} {...line} />
      <text x="110" y="202" fontSize="38" textAnchor="middle" fill={RED}>0:03</text>
      <Title lines={['BOM', 'HẸN GIỜ']} x={16} y={50} size={40} anchor="start" />
    </>
  ),
  'dau-sung': () => (
    <>
      <rect width="230" height="290" fill="#e2893b" />
      <circle cx="115" cy="190" r="86" fill={GOLD} />
      <path d="M0 236H230V290H0Z" fill="#7b3f22" {...line} />
      <path d="M22 236V170h14v24h10v-34h14v48H48v28M188 236v-52h-14v-22h14v-26h16v48h14v24h-14v28" fill={LEAF} {...line} />
      {[[92, 1], [146, -1]].map(([x, d]) => (
        <g key={x} transform={`translate(${x} 206) scale(${d} 1)`} fill={INK}>
          <path d="M-9-40h18l4 8h9v4h-44v-4h9z" /><circle cy="-22" r="9" />
          <path d="M-12-14h24l10 30l-7 3l-6-18l2 45h-9l-3-28l-4 28h-9l2-48z" /><path d="M8-10l18 6v6l-20-3z" />
        </g>
      ))}
      <Title lines={['ĐẤU SÚNG']} y={52} size={39} fill={CREAM} />
      <Title lines={['miền biên']} y={90} size={32} fill={GOLD} />
    </>
  ),
  'lat-gach': () => (
    <>
      <rect width="230" height="290" fill={CREAM} />
      {range(30).map((i) => {
        const x = (i % 5) * 46, y = 60 + Math.floor(i / 5) * 46, k = ((i % 5) + Math.floor(i / 5)) % 4;
        if (i === 13) return <rect key={i} x={x} y={y} width="46" height="46" fill={INK} opacity=".25" />;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect width="46" height="46" fill={[INDIGO, TEAL, RED, GOLD][k]} {...line} />
            <path d={k % 2 ? 'M23 6L40 23L23 40L6 23Z' : 'M0 0Q23 23 46 0Q23 23 46 46Q23 23 0 46Q23 23 0 0Z'} fill={CREAM} />
            <circle cx="23" cy="23" r="5" fill={INK} />
          </g>
        );
      })}
      <g transform={at(150, 215, 16)}><rect x="-26" y="-26" width="52" height="52" fill={TEAL} {...line} /><path d="M0-18L18 0L0 18L-18 0Z" fill={CREAM} /></g>
      <Title lines={['LÁT GẠCH']} y={43} size={40} fill={GOLD} />
    </>
  ),
  'tho-ngoc': () => (
    <>
      <rect width="230" height="290" fill="#2c1b3d" /><Rays x={115} y={176} n={12} fill="#442a5c" />
      {[[115, 170, 1.9, '#4fb3bf', '#a5e0e5'], [52, 228, 0.9, RED, PINK], [184, 232, 1, LEAF, '#8fd19e'], [188, 112, 0.6, GOLD, '#f6d98a']].map(([x, y, s, a, b]) => (
        <g key={x as number} transform={at(x as number, y as number, 0, s as number)}>
          <path d="M-22-30H22L40-8L0 42L-40-8Z" fill={a as string} {...line} strokeWidth="2" />
          <path d="M-22-30L-13-8L0-30L13-8L22-30M-40-8H40M-13-8L0 42L13-8" fill="none" stroke={b as string} strokeWidth="2" />
        </g>
      ))}
      <path d="M46 118v-16M38 110h16M172 186v-12M166 180h12" stroke={CREAM} strokeWidth="3" />
      <Title lines={['THỢ NGỌC']} y={55} size={38} />
    </>
  ),
  'noi-gian': () => (
    <>
      <rect width="230" height="290" fill={CREAM} />
      <path d="M0 98L230 150V290H0Z" fill={GOLD} />
      {/* Một mặt nạ hai nửa: nửa hiền là phe ta, nửa gian là kẻ trà trộn. */}
      <path d="M34 138Q4 122 -6 150M196 138Q226 122 236 150" fill="none" {...line} strokeWidth={6} />
      <path d="M115 90Q62 90 26 112Q20 208 115 278Z" fill="#fffaf0" {...line} strokeWidth={5} />
      <path d="M115 90Q168 90 204 112Q210 208 115 278Z" fill={RED} {...line} strokeWidth={5} />
      <path d="M48 154Q70 126 96 154Q72 166 48 154Z" fill={INK} />
      <path d="M46 128Q68 112 98 130" fill="none" {...line} strokeWidth={5} />
      <path d="M132 156L184 132Q184 168 154 168Q138 168 132 156Z" fill={INK} />
      <circle cx="160" cy="154" r="5" fill={GOLD} />
      <path d="M128 130L188 112" fill="none" {...line} strokeWidth={7} />
      <path d="M66 208Q86 236 115 232" fill="none" {...line} strokeWidth={6} />
      <path d="M115 232Q148 232 170 200L164 224Q144 250 115 248Z" fill={CREAM} {...line} />
      <circle cx="60" cy="190" r="10" fill={PINK} />
      {[LEAF, RED, LEAF].map((c, i) => <circle key={i} cx={22 + i * 19} cy={272} r="7.5" fill={c} {...line} strokeWidth={2.5} />)}
      <Title lines={['NỘI GIÁN']} y={58} size={45} fill={INDIGO} shadow={RED} />
    </>
  ),
  'mat-danh': () => (
    <>
      <rect width="230" height="290" fill="#d9cdb0" />
      {range(9).map((i) => (
        <g key={i} transform={at(48 + (i % 3) * 68, 128 + Math.floor(i / 3) * 50, ((i * 5) % 7) - 3)}>
          <rect x="-30" y="-21" width="60" height="42" rx="4" fill={[CREAM, RED, CREAM, INDIGO, INK, CREAM, RED, CREAM, INDIGO][i]} {...line} />
          <path d="M-18 6h36" stroke={[INK, CREAM, INK, CREAM, CREAM, INK, CREAM, INK, CREAM][i]} strokeWidth="4" />
        </g>
      ))}
      <g transform={at(160, 214, -20)}>
        <path d="M24 24L58 60" stroke={INK} strokeWidth="16" strokeLinecap="round" />
        <circle r="36" fill={SKY} fillOpacity=".6" {...line} strokeWidth="9" />
        <ellipse rx="22" ry="12" fill={CREAM} {...line} /><circle r="7" fill={INK} />
      </g>
      <Title lines={['MẬT DANH']} y={62} size={40} fill={RED} shadow={CREAM} r={-4} />
      <rect x="40" y="76" width="150" height="10" fill={INK} />
    </>
  ),
  'tranh-mong': () => (
    <>
      <rect width="230" height="290" fill="#4a3170" />
      <path d="M40 70H190V230H40Z" fill={SKY} {...line} strokeWidth="10" />
      <path d="M45 196q30-24 62 0t78-8V225H45Z" fill={TEAL} />
      <g fill={CREAM} {...line}>
        <path d="M70 150c-4-26 30-36 42-18c10-22 46-14 42 10c22 0 24 28 2 30H74c-22-2-22-22-4-22z" />
      </g>
      <path d="M140 172q6 40-22 62q-14 10-26 2" fill="none" {...line} />
      <path d="M96 222c20-24 52-22 64-4c-22-6-30 4-32 18c-8-14-20-18-32-14z" fill={RED} {...line} />
      <path d="M168 58c-26 6-22 46 8 40c-14-4-20-26-8-40z" fill={GOLD} {...line} />
      {[[24, 110], [210, 150], [28, 220], [206, 250]].map(([x, y]) => <path key={x} d="M0-9L3-3L9 0L3 3L0 9L-3 3L-9 0L-3-3Z" transform={at(x!, y!)} fill={GOLD} />)}
      <Title lines={['TRANH MỘNG']} y={45} size={31} />
    </>
  ),
  'ghep-dat': () => (
    <>
      <rect width="230" height="290" fill="#5c3d26" />
      {range(12).map((i) => {
        const x = 7 + (i % 3) * 72, y = 66 + Math.floor(i / 3) * 56;
        if (i === 7) return null;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect width="72" height="56" fill={[LEAF, LEAF, '#d9b861'][i % 3]} {...line} />
            {i % 4 === 0 && <path d="M0 40Q30 10 72 26" fill="none" stroke={CREAM} strokeWidth="9" />}
            {i % 4 === 1 && <path d="M20 40v-16l12-10l12 10v16zM48 46v-12l8-7l8 7v12z" fill={RED} {...line} />}
            {i % 4 === 2 && <path d="M14 42l10-24l10 24zM36 46l11-28l11 28z" fill="#245233" {...line} />}
            {i % 4 === 3 && <path d="M0 14Q36 44 72 18" fill="none" stroke={SKY} strokeWidth="12" />}
          </g>
        );
      })}
      <g transform={at(126, 216, -13)}><rect x="-36" y="-28" width="72" height="56" fill="#d9b861" {...line} strokeWidth="4" /><path d="M-36 8Q0-24 36 0" fill="none" stroke={CREAM} strokeWidth="9" /></g>
      <Pawn x={60} y={142} fill={INDIGO} s={0.8} />
      <Title lines={['GHÉP ĐẤT']} y={46} size={40} fill={GOLD} />
    </>
  ),
  'dao-hoang': () => (
    <>
      <rect width="230" height="290" fill={TEAL} />
      {range(7).map((i) => <path key={i} d={`M-10 ${92 + i * 32}q15-10 30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0`} fill="none" stroke="#4d9ca0" strokeWidth="3" />)}
      <path d="M26 214C30 168 68 150 96 156C106 112 164 112 176 162C208 176 214 214 190 232C150 262 62 258 26 214Z" fill="#e9cc83" {...line} />
      <path d="M46 210C56 184 80 172 104 178C116 138 156 138 160 180C188 190 192 216 166 224C132 240 76 238 46 210Z" fill={LEAF} {...line} />
      <path d="M94 204C96 174 90 140 100 112" fill="none" stroke="#7b4a26" strokeWidth="9" strokeLinecap="round" />
      <path d="M100 112c-30-16-50 0-52 18c16-14 34-12 52-18c-10-30-36-26-44-18c20 0 32 6 44 18c10-30 36-28 46-16c-20-2-34 4-46 16c28-8 44 8 44 26c-12-18-28-22-44-26z" fill="#2f6b3d" {...line} />
      <path d="M128 206v-22l16-14l16 14v22z" fill={CREAM} {...line} /><path d="M124 186l20-18l20 18z" fill={RED} {...line} />
      <Title lines={['ĐẢO', 'KHAI HOANG']} x={214} y={42} size={32} anchor="end" />
    </>
  ),
  'lap-ban': () => (
    <>
      <rect width="230" height="290" fill={CREAM} />
      {[1, 0.74, 0.5, 0.28].map((k, i) => (
        <path key={k} d="M0-112C62-118 96-62 88-10S122 84 40 96S-76 108-94 40S-70-106 0-112Z"
          fill={['#cbd8a8', '#a9c088', '#b08a5a', '#8a6440'][i]} {...line} strokeWidth={3.5 / k} transform={at(126, 126, k * 40, k)} />
      ))}
      <path d="M108 112l18-26l18 26l-10-4l-8 8l-8-8Z" fill="#fff" {...line} />
      <path d="M22 196Q70 214 66 168T104 150T126 122" fill="none" stroke={RED} strokeWidth="6" strokeDasharray="3 13" strokeLinecap="round" />
      <path d="M126 108V66" {...line} /><path d="M126 66l34 10l-34 12z" fill={RED} {...line} />
      <g transform={at(40, 48)}>
        <circle r="26" fill="#fffaf0" {...line} /><path d="M0-22L7 0H-7Z" fill={RED} {...line} strokeWidth="2" /><path d="M0 22L-7 0H7Z" fill={INDIGO} {...line} strokeWidth="2" />
      </g>
      <Pawn x={32} y={180} fill={INDIGO} s={0.8} />
      <path d="M-4 222L234 208V294H-4Z" fill={INDIGO} {...line} />
      <Title lines={['LẬP BẢN']} y={258} size={40} fill={GOLD} r={-3} />
    </>
  ),
  'ky-quan': () => (
    <>
      <rect width="230" height="290" fill="#e59a57" />
      <circle cx="115" cy="120" r="70" fill="#f6d27a" />
      {[[36, 226, 158], [52, 194, 126], [68, 162, 94], [84, 130, 62]].map(([x, y, w], i) => (
        <g key={y}>
          <rect x={x} y={y! - 2} width={w} height="34" fill={i % 2 ? '#b85c38' : '#c96d43'} {...line} />
          {range(Math.floor(w! / 30)).map((j) => <path key={j} d={`M${x! + 14 + j * 30} ${y! + 32}v-18a7 7 0 0 1 14 0v18z`} fill={INK} />)}
        </g>
      ))}
      <path d="M78 130Q115 108 152 130Q138 108 142 98L115 74L88 98Q92 108 78 130Z" fill={LEAF} {...line} />
      <path d="M115 74V56" {...line} /><circle cx="115" cy="52" r="6" fill={GOLD} {...line} />
      <path d="M0 260H230V290H0Z" fill={INDIGO} {...line} />
      <path d="M178 72l8 16l18 2l-13 12l4 18l-17-9" fill="none" {...line} />
      <Title lines={['KỲ QUAN']} y={42} size={42} />
    </>
  ),
  'song-thanh': () => (
    <>
      <rect width="230" height="290" fill={RED} />
      <path d="M230 62V290H0V236Z" fill={INDIGO} />
      <path d="M-6 232Q60 176 112 170T236 56L236 84Q180 148 122 190T-6 262Z" fill={SKY} {...line} />
      {/* Thành đỏ ở trên trái, thành chàm lộn ngược phía dưới phải: hai bên đối đầu. */}
      {[[14, 92, 0, CREAM, GOLD], [216, 196, 180, CREAM, PINK]].map(([x, y, r, wall, roof]) => (
        <g key={String(r)} transform={at(x as number, y as number, r as number)}>
          <path d="M0 0H104V62H0ZM0 0V-12H14V0M30 0V-12H44V0M60 0V-12H74V0M90 0V-12H104V0" fill={wall as string} {...line} />
          <path d="M22-12V-44H82V-12" fill={wall as string} {...line} />
          <path d="M8-42Q30-48 52-76Q74-48 96-42Z" fill={roof as string} {...line} />
          <path d="M38 62V36Q52 18 66 36V62Z" fill={INK} />
        </g>
      ))}
      <Title lines={['SONG', 'THÀNH']} x={160} y={58} size={34} fill={GOLD} r={6} />
    </>
  ),
  'cho-noi': () => (
    <>
      <rect width="230" height="290" fill={TEAL} />
      {range(9).map((i) => <path key={i} d={`M${(i % 2) * 24 - 20} ${24 + i * 32}q12-9 24 0t24 0M${150 - (i % 3) * 22} ${40 + i * 32}q12-9 24 0t24 0`} fill="none" stroke={SKY} strokeWidth="3" strokeLinecap="round" />)}
      {([[58, 168, -22, GOLD, 'round'], [158, 128, 14, RED, 'long'], [132, 242, 72, LEAF, 'round']] as const).map(([x, y, r, goods, kind]) => (
        <g key={x} transform={at(x, y, r)}>
          <path d="M0-84Q40-40 34 20Q30 60 0 78Q-30 60-34 20Q-40-40 0-84Z" fill="#8a5a34" {...line} />
          <path d="M0-66Q27-34 23 18Q20 46 0 60Q-20 46-23 18Q-27-34 0-66Z" fill="#c08a52" {...line} strokeWidth="2" />
          {[-34, -14, 6].flatMap((dy, row) => [-10, 10].map((dx) => kind === 'round'
            ? <circle key={`${dy}${dx}`} cx={dx + (row % 2) * 3} cy={dy} r="11" fill={goods} {...line} strokeWidth="2.5" />
            : <ellipse key={`${dy}${dx}`} cx={dx} cy={dy} rx="8" ry="13" fill={goods} {...line} strokeWidth="2.5" />))}
          {/* Nón lá của người chèo nhìn từ trên. */}
          <circle cx="0" cy="38" r="19" fill={CREAM} {...line} /><path d="M0 19V57M-19 38H19M-13 25L13 51M13 25L-13 51" stroke={INK} strokeWidth="1.2" />
        </g>
      ))}
      <path d="M12 12H218V70H12Z" fill={CREAM} {...line} />
      <Title lines={['CHỢ NỔI']} y={56} size={42} fill={RED} />
    </>
  ),
  'lang-nghe': () => (
    <>
      <rect width="230" height="290" fill="#e9b949" />
      <path d="M78 -4H234V294H78Z" fill="#2d8a8f" {...line} />
      <g transform="translate(152 140)">
        <path d="M-40-112h80q4 12-10 22q-6 16 12 32q42 34 36 82q-4 44-46 78h-64q-42-34-46-78q-6-48 36-82q18-16 12-32q-14-10-10-22Z" fill="#c96d43" {...line} />
        <path d="M-70-14Q0 10 70-14M-72 58Q0 82 72 58" fill="none" stroke={CREAM} strokeWidth="6" />
        {/* Cá chép vẽ men trên thân bình. */}
        <path d="M-36 30Q-6-4 34 26L54 10V52L34 36Q-6 66-36 30Z" fill={CREAM} {...line} />
        <circle cx="-22" cy="26" r="4" fill={INK} /><path d="M-6 16q10 14 0 28M12 16q10 14 0 28" fill="none" stroke="#c96d43" strokeWidth="3" />
        <ellipse cx="0" cy="112" rx="66" ry="14" fill="#8a5a34" {...line} />
      </g>
      <path d="M60 232Q110 196 150 236T236 222V250Q190 282 148 262T64 260Z" fill={PLUM} {...line} />
      <path d="M66 244Q112 214 150 250T236 236" fill="none" stroke={PINK} strokeWidth="4" />
      <Title lines={['L', 'À', 'N', 'G']} x={22} y={46} size={34} fill={RED} shadow={CREAM} gap={1.06} />
      <Title lines={['N', 'G', 'H', 'Ề']} x={54} y={136} size={34} fill={INDIGO} shadow={CREAM} gap={1.06} />
    </>
  ),
  'mam-com': () => (
    <>
      <rect width="230" height="290" fill={LEAF} />
      <circle cx="115" cy="170" r="106" fill="#c98d3e" {...line} />
      <circle cx="115" cy="170" r="92" fill="none" stroke={INK} strokeWidth="2" strokeDasharray="7 6" />
      <g transform="translate(115 122)"><circle r="33" fill={CREAM} {...line} /><path d="M-24 4C-24-30 24-30 24 4Z" fill="#fff" {...line} /></g>
      <g transform="translate(66 182)"><circle r="33" fill={CREAM} {...line} /><circle r="24" fill={GOLD} /><path d="M-14-4q8 10 16 0M0 10q8-8 14 0" fill="none" stroke={LEAF} strokeWidth="5" /></g>
      <g transform="translate(164 182)"><circle r="33" fill={CREAM} {...line} /><path d="M-22 2Q0-26 20-4Q18 20-6 16Z" fill="#9c4a27" {...line} /><circle cx="2" cy="0" r="6" fill={GOLD} /></g>
      <g transform="translate(115 228)"><circle r="28" fill={CREAM} {...line} /><path d="M-16 6C-14-18 0-10 2 4C6-18 22-12 14 8Z" fill="#5da35a" {...line} /></g>
      <circle cx="115" cy="173" r="13" fill="#8a3d1c" {...line} />
      <path d="M186 110L224 232M198 108L230 226" stroke="#7b3f22" strokeWidth="6" strokeLinecap="round" />
      <Title lines={['MÂM CƠM', 'NHÀ']} y={38} size={32} />
    </>
  ),
  'pho-cho': () => (
    <>
      <rect width="230" height="290" fill={INDIGO} />
      <path d="M0 74Q115 112 230 66" fill="none" stroke={CREAM} strokeWidth="2.5" />
      {[[30, 108, 0.8, RED], [88, 128, 1.05, GOLD], [152, 122, 0.95, RED], [204, 100, 0.75, PINK]].map(([x, y, s, c]) => (
        <g key={x as number} transform={at(x as number, y as number, 0, s as number)}>
          <path d="M0-38v12" stroke={CREAM} strokeWidth="2.5" />
          <ellipse rx="27" ry="25" fill={c as string} {...line} /><path d="M0-25C-18-10-18 10 0 25C18 10 18-10 0-25" fill="none" stroke={INK} strokeWidth="2" />
          <path d="M-10-28h20v6h-20zM-10 22h20v6h-20z" fill={INK} /><path d="M-4 28v16M4 28v16" stroke={c as string} strokeWidth="3" />
        </g>
      ))}
      <path d="M14 190L40 166H190L216 190Z" fill={RED} {...line} />
      {range(8).map((i) => <path key={i} d={`M${14 + i * 25.25} 190h25.25a12.6 12.6 0 0 1-25.25 0z`} fill={i % 2 ? CREAM : RED} {...line} />)}
      <path d="M22 232H208V290H22Z" fill="#8a5a34" {...line} />
      {[[52, GOLD], [86, LEAF], [120, RED], [154, CREAM], [182, PLUM]].map(([x, c]) => <circle key={x} cx={x as number} cy="228" r="17" fill={c as string} {...line} />)}
      <Title lines={['PHỐ CHỢ']} y={46} size={44} fill={GOLD} />
    </>
  ),
  'giu-ai': () => (
    <>
      <rect width="230" height="290" fill="#d8c59a" />
      <path d="M0 150L50 84L92 140L140 66L230 156V200H0Z" fill={TEAL} {...line} />
      <path d="M22 290V172H42V156H62V172H80V152H150V172H168V156H188V172H208V290Z" fill="#a9462f" {...line} />
      <path d="M90 290V232a25 25 0 0 1 50 0V290Z" fill={INK} />
      <path d="M62 152Q115 130 168 152Q150 130 152 120H78Q80 130 62 152Z" fill={INDIGO} {...line} />
      {[[36, -1, RED], [194, 1, GOLD]].map(([x, d, c]) => (
        <g key={x as number}><path d={`M${x} 172V84`} {...line} /><path d={`M${x} 86l${(d as number) * 30} 10l${-(d as number) * 8} 12l${(d as number) * 6} 14l${-(d as number) * 28}-6z`} fill={c as string} {...line} /></g>
      ))}
      <path d="M22 204h186M22 236h68M140 236h68M22 266h68M140 266h68" stroke={INK} strokeWidth="2" opacity=".5" />
      <Title lines={['GIỮ ẢI']} y={52} size={54} fill={RED} shadow={CREAM} />
    </>
  ),
  'mat-tham': () => (
    <>
      <rect width="230" height="290" fill={PLUM} />
      <circle cx="115" cy="130" r="84" fill={GOLD} {...line} />
      <path d="M62 214C60 172 82 162 100 158L90 140C84 120 88 106 92 100L60 102Q80 88 94 88Q98 56 128 60Q150 64 150 90L176 98L142 102C142 130 132 146 126 156C156 162 174 178 172 214Z" fill={INK} />
      {[['3', 34, -10, INK], ['7', 74, -4, CREAM], ['?', 115, 0, RED], ['9', 156, 4, INK], ['11', 196, 10, CREAM]].map(([n, x, r, c]) => (
        <g key={n as string} transform={at(x as number, 236, r as number)}>
          <rect x="-18" y="-28" width="36" height="56" rx="6" fill={c as string} {...line} />
          <text y="9" fontSize="25" textAnchor="middle" fill={c === CREAM ? INK : CREAM}>{n}</text>
        </g>
      ))}
      <Title lines={['MẬT THÁM']} y={42} size={38} />
    </>
  ),
  'tru-yeu': () => (
    <>
      <rect width="230" height="290" fill={NIGHT} /><Rays x={115} y={150} fill={TEAL} o={0.45} />
      <circle cx="115" cy="138" r="70" fill={GOLD} {...line} />
      {/* Đầu chằn tinh tràn khỏi mặt trăng. */}
      <path d="M62 106L34 58L86 84ZM168 106L196 58L144 84Z" fill={CREAM} {...line} />
      <path d="M52 146C52 96 80 80 115 80C150 80 178 96 178 146C182 204 152 222 115 222C78 222 48 204 52 146Z" fill={LEAF} {...line} />
      <path d="M68 122L104 140M162 122L126 140" fill="none" {...line} strokeWidth="9" />
      {[90, 140].map((x) => <g key={x}><circle cx={x} cy="148" r="11" fill={GOLD} {...line} /><circle cx={x} cy="150" r="4" fill={INK} /></g>)}
      <path d="M80 174H150C146 204 132 210 115 210C98 210 84 204 80 174Z" fill={RED} {...line} />
      <path d="M86 174l7 17l8-17M129 174l8 17l7-17" fill={CREAM} {...line} />
      {/* Đội trừ yêu ở chân bìa. */}
      <Pawn x={34} y={250} fill={RED} s={1.3} /><Pawn x={72} y={262} fill={SKY} /><Pawn x={152} y={254} fill={GOLD} s={1.15} />
      <g transform={at(113, 250, -8)}>
        <path d="M0-30L27-15V15L0 30L-27 15V-15Z" fill={CREAM} {...line} />
        <path d="M0-19L18 12H-18Z" fill="none" stroke={INK} strokeWidth="2" />
        <text y="7" fontSize="15" textAnchor="middle" fill={RED}>20</text>
      </g>
      <Title lines={['TRỪ YÊU']} y={48} size={46} fill={CREAM} shadow={RED} />
    </>
  ),
  'thap-den': () => (
    <>
      <rect width="230" height="290" fill="#0f2a33" />
      {[86, 66, 48].map((r, i) => <circle key={r} cx="115" cy="128" r={r} fill={GOLD} opacity={0.14 + i * 0.1} />)}
      <path d="M115 76C142 110 140 148 115 156C90 148 90 112 115 76Z" fill={GOLD} {...line} />
      <path d="M115 112C126 128 126 146 115 150C104 146 104 130 115 112Z" fill={CREAM} />
      <path d="M115 156v16" {...line} stroke={CREAM} />
      <path d="M92 170H138V244H92Z" fill={CREAM} {...line} /><path d="M92 170q12 30 16 4q8 22 14 0" fill="none" {...line} />
      <path d="M60 244H170L152 264H78Z" fill="#b7791f" {...line} />
      {[[36, 210], [196, 206]].map(([x, y]) => <g key={x}><path d={`M${x} ${y! - 26}c9 12 8 22 0 24c-8-2-9-12 0-24z`} fill={GOLD} /><rect x={x! - 8} y={y} width="16" height="30" fill={CREAM} {...line} /></g>)}
      <Title lines={['THẮP ĐÈN']} y={48} size={40} fill={GOLD} />
    </>
  ),
  caro: () => (
    <>
      <rect width="230" height="290" fill={CREAM} />
      <path d={range(9).map((i) => `M${-4 + i * 30} 96V290M-4 ${96 + i * 30}H234`).join('')} stroke={INK} strokeWidth="2" opacity=".55" />
      <rect x="0" y="0" width="230" height="96" fill={INDIGO} />
      {[[56, 156], [86, 156], [116, 156]].map(([x, y], i) => (
        <path key={`x${i}`} d={`M${x! - 11} ${y! - 11}l22 22M${x! + 11} ${y! - 11}l-22 22`} stroke={RED} strokeWidth="9" strokeLinecap="round" />
      ))}
      <path d="M26 246l30-30M26 216l30 30" stroke={RED} strokeWidth="9" strokeLinecap="round" />
      {[[56, 216], [86, 186], [146, 126]].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="12" fill="none" stroke={INDIGO} strokeWidth="8" />
      ))}
      {[[146, 186], [176, 216]].map(([x, y]) => <path key={`${x}${y}`} d={`M${x! - 11} ${y! - 11}l22 22M${x! + 11} ${y! - 11}l-22 22`} stroke={RED} strokeWidth="9" strokeLinecap="round" />)}
      <Title lines={['CỜ CARO']} y={64} size={48} fill={GOLD} shadow={RED} r={-4} />
    </>
  ),
  'ban-thuyen': () => (
    <>
      <rect width="230" height="290" fill={NIGHT} />
      <circle cx="176" cy="62" r="30" fill={CREAM} {...line} />
      <path d="M0 150C30 138 60 162 90 150S150 138 180 150S214 160 230 150V290H0Z" fill={INDIGO} {...line} />
      <path d="M30 150L44 122H178L202 150Z" fill={RED} {...line} />
      <path d="M44 122V92H92V122M112 122V70H146V122" fill={CREAM} {...line} />
      <path d="M129 70V48M129 48l24 8l-24 8" fill={GOLD} {...line} />
      <path d="M52 158H190M56 172H184" stroke={INK} strokeWidth="3" opacity=".5" />
      {[[62, 134], [88, 134], [152, 134], [178, 134]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" fill={INK} />)}
      {[[40, 214], [98, 232], [160, 206], [196, 238]].map(([x, y], i) => (
        <path key={i} d={`M${x! - 22} ${y}q11-16 22 0q11-16 22 0`} fill="none" stroke={SKY} strokeWidth="5" strokeLinecap="round" />
      ))}
      <path d="M110 262C100 244 112 232 116 214C122 232 134 244 122 262Z" fill={CREAM} {...line} />
      <circle cx="198" cy="190" r="9" fill={GOLD} {...line} />
      <Title lines={['BẮN', 'THUYỀN']} y={206} size={36} fill={GOLD} shadow={RED} x={92} />
    </>
  ),
};

export function Cover({ slug, className = '' }: { slug: string; className?: string }) {
  const info = gameInfo(slug);
  const players = info.min === info.max ? info.min : `${info.min}–${info.max}`;
  return (
    <svg className={`cover ${className}`} viewBox="0 0 230 290" role="img" aria-label={`${info.name}, ${players} người`}
      style={{ fontFamily: 'var(--display)', fontWeight: 800 } as CSSProperties}>
      {ART[slug]?.() ?? <><rect width="230" height="290" fill={info.color} /><Title lines={[info.name]} y={140} size={26} /></>}
      {/* Tem nhà làm và số người, chung cho cả tủ. */}
      <rect x="5" y="5" width="220" height="280" rx="4" fill="none" stroke={CREAM} strokeOpacity=".55" strokeWidth="1.5" />
      <g transform="translate(196 270)">
        <rect x="-26" y="-11" width="55" height="21" rx="10.5" fill={CREAM} stroke={INK} strokeWidth="2" />
        <circle cx="-15" cy="-3" r="3.2" fill={INK} /><path d="M-21 6a6 6 0 0 1 12 0z" fill={INK} />
        <text x="11" y="4" fontSize="11.5" textAnchor="middle" fill={INK}>{players}</text>
      </g>
    </svg>
  );
}
