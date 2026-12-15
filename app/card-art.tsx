// Hình trên lá bài, vẽ tay cùng lối mộc bản với bìa hộp: mảng phẳng, viền mực. Khung 48×48.
import type { ReactNode } from 'react';

const INK = '#22160f', CREAM = '#f6e9c9', RED = '#c8402f', BLUE = '#35619c', LEAF = '#3c7a4b',
  GOLD = '#e8a92c', PLUM = '#7a4a86', TEAL = '#27737a', WOOD = '#a8683a', SKIN = '#eab98a', GREY = '#9a9aa6';

const P = (d: string, fill = 'none', w = 2.4) => <path d={d} fill={fill} stroke={INK} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />;
const C = (x: number, y: number, r: number, fill: string, w = 2.4) => <circle cx={x} cy={y} r={r} fill={fill} stroke={w ? INK : 'none'} strokeWidth={w} />;
const R = (x: number, y: number, w: number, h: number, fill: string, rx = 2) => <rect x={x} y={y} width={w} height={h} rx={rx} fill={fill} stroke={INK} strokeWidth="2.4" />;
const dot = (x: number, y: number, r = 1.8, fill = INK) => <circle cx={x} cy={y} r={r} fill={fill} />;

const wolf = (fur: string, eye: string, extra?: ReactNode) => (
  <>
    {P('M8 4L17 14H31L40 4L42 20L45 30L32 36L24 45L16 36L3 30L6 20Z', fur)}
    {P('M17 30L24 26L31 30L27 39L24 41L21 39Z', CREAM, 1.6)}
    {P('M12 21L21 25L14 27ZM36 21L27 25L34 27Z', eye, 1.4)}
    {P('M22 31H26L24 34Z', INK, 1)}
    {extra}
  </>
);
/** Một khuôn mặt, đổi áo, mũ và râu tóc để ra nhiều người. */
const face = (x: number, y: number, s: number, shirt: string, top?: ReactNode, under?: ReactNode) => (
  <g transform={`translate(${x} ${y}) scale(${s}) translate(-24 -24)`}>
    {P('M10 46C10 34 17 31 24 31C31 31 38 34 38 46Z', shirt)}
    {C(24, 22, 11, SKIN)}
    {dot(20, 22)}{dot(28, 22)}
    {under ?? P('M21 27Q24 29 27 27', 'none', 1.6)}
    {top}
  </g>
);
const nonLa = P('M7 17L24 3L41 17Q24 21 7 17Z', '#e9cc83');
const hat = (fill: string, band = INK) => (
  <>
    {P('M14 14L17 4Q24 8 31 4L34 14Z', fill)}
    {P('M5 16Q24 9 43 16Q24 21 5 16Z', fill)}
    <path d="M15 12Q24 15 33 12" stroke={band} strokeWidth="2.5" fill="none" />
  </>
);
const hair = (fill: string) => P('M12 24C9 8 39 8 36 24C34 16 30 14 24 14C20 17 15 17 12 24Z', fill);
const beard = (fill: string) => P('M15 26Q24 30 33 26Q33 40 24 41Q15 40 15 26Z', fill);
const gun = (n?: number) => (
  <>
    {P('M5 14H42V21H26L24 27H18L14 40H5L9 26Z', GREY)}
    {P('M19 27Q19 34 26 31L27 21', 'none', 2)}
    {C(21, 18, 2.5, INK, 0)}
    {n !== undefined && <>{C(35, 35, 10, GOLD)}<text x="35" y="40" fontSize="15" fontWeight="800" textAnchor="middle" fill={INK}>{n}</text></>}
  </>
);
const bottle = (fill: string, label: string) => <>{P('M20 4H28V13L34 20V44H14V20L20 13Z', fill)}{R(14, 25, 20, 11, label, 0)}</>;
const mug = (x: number, y: number) => <g transform={`translate(${x} ${y})`}>{P('M16 6C24 5 24 20 16 19', 'none', 3)}{R(0, 5, 16, 20, GOLD)}{P('M-2 7C0 0 6 4 8 1C12 4 18 0 18 7Z', CREAM)}</g>;
const arrow = (d: string, head: string, fill: string) => <>{<path d={d} fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" />}<path d={d} fill="none" stroke={fill} strokeWidth="4" strokeLinecap="round" />{P(head, fill, 2)}</>;
const bowl = (fill: string, inside: ReactNode) => <>{inside}{P('M4 24H44C43 36 35 42 24 42S5 36 4 24Z', fill)}{P('M16 42H32L30 46H18Z', fill)}<path d="M9 30Q24 36 39 30" fill="none" stroke={CREAM} strokeWidth="2" /></>;
const shell = (
  <>
    {P('M8 38C4 14 30 0 42 16C50 28 40 44 28 42Z', PLUM)}
    {P('M28 42C18 36 18 22 28 20C36 19 38 30 31 31', 'none', 2)}
    {P('M8 38L28 42', 'none')}
  </>
);
const roofed = (body: string, roof: string, floors: number) => (
  <>
    {Array.from({ length: floors }, (_, i) => {
      const y = 44 - (i + 1) * (36 / floors), w = 36 - i * 8;
      return <g key={i}>{R(24 - w / 2 + 3, y + 4, w - 6, 36 / floors - 4, body, 0)}{P(`M${24 - w / 2 - 2} ${y + 5}Q24 ${y - 4} ${24 + w / 2 + 2} ${y + 5}Z`, roof, 2)}</g>;
    })}
    {P('M4 45H44', 'none')}
  </>
);

const G = {
  // Bom hẹn giờ
  bom: <>{C(21, 29, 15, INK)}<path d="M12 27Q14 20 21 19" stroke={CREAM} strokeWidth="3" fill="none" strokeLinecap="round" />{P('M29 14L36 21', 'none', 7)}{P('M34 16Q38 4 44 10', 'none')}{P('M44 3L45 8L48 10L44 12L43 17L41 12L37 10L42 8Z', GOLD, 1.5)}</>,
  go: <>{P('M17 14V9H31V14', 'none', 3)}{R(5, 14, 38, 28, RED, 4)}{P('M5 25H43', 'none')}{P('M24 29V39M19 34H29', 'none', 4)}{R(20, 22, 8, 6, GOLD)}</>,
  ep: <>{arrow('M5 17H30', 'M27 8L45 17L27 26Z', RED)}{arrow('M5 35H22', 'M20 27L36 35L20 43Z', GOLD)}</>,
  ne: <>{P('M14 6H28V26L40 32Q46 36 42 42H14Z', WOOD)}{P('M14 36H43M14 14H28', 'none')}{P('M2 16H10M3 25H10M2 34H9', 'none')}</>,
  xin: <>{P('M4 30Q10 22 18 30L24 36L30 30Q38 22 44 30L34 44H14Z', SKIN)}{R(17, 5, 14, 20, CREAM, 3)}{P('M24 9L28 15L24 21L20 15Z', RED, 1.4)}</>,
  xao: <>{arrow('M5 36C20 36 24 12 36 12', 'M33 4L46 12L33 20Z', TEAL)}{arrow('M5 12C20 12 24 36 36 36', 'M33 28L46 36L33 44Z', GOLD)}</>,
  soi: <>{C(24, 21, 16, '#9cc7ef')}<path d="M14 18Q16 10 24 9" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />{P('M12 37H36L40 45H8Z', PLUM)}{P('M24 15L26 20L31 22L26 24L24 29L22 24L17 22L22 20Z', CREAM, 1)}</>,
  chan: <>{P('M13 28V11Q16 7 19 11V23V7Q22 3 25 7V23V9Q28 5 31 9V24V14Q34 11 37 14V30Q37 44 24 45Q16 45 11 36L5 27Q7 22 13 28Z', SKIN)}</>,
  ga: <>{P('M10 30C10 18 20 18 26 22L34 10C40 10 42 16 40 20C40 36 32 40 22 40C14 40 10 36 10 30Z', CREAM)}{P('M33 9L35 3L38 7L41 4L40 11Z', RED, 1.6)}{P('M40 15L47 18L40 21Z', GOLD, 1.6)}{dot(36, 16)}{P('M10 30L3 20L13 24', CREAM)}{P('M20 40V46M28 40V46', 'none')}</>,
  vit: <>{P('M4 28L10 30C16 26 24 28 26 30V16C26 4 40 6 39 16L46 20L38 23C38 30 42 40 26 41C10 42 6 36 4 28Z', GOLD)}{dot(33, 13)}{P('M39 16L47 19L39 23Z', RED, 1.6)}{P('M14 33Q22 37 28 33', 'none')}</>,
  lon: <>{P('M8 10L18 14H30L40 10L38 22Q44 30 38 38Q24 48 10 38Q4 30 10 22Z', '#f0a9a0')}{dot(17, 24)}{dot(31, 24)}<ellipse cx="24" cy="33" rx="9" ry="6" fill="#e7877a" stroke={INK} strokeWidth="2" />{dot(21, 33)}{dot(27, 33)}</>,
  trau: <>{P('M2 8C4 22 12 20 16 18M46 8C44 22 36 20 32 18', 'none', 5)}{P('M13 16H35L33 34Q33 44 24 44T15 34Z', '#5b5560')}{dot(19, 25, 2, CREAM)}{dot(29, 25, 2, CREAM)}{C(24, 36, 6, GREY)}{dot(21, 36)}{dot(27, 36)}</>,
  coc: <>{P('M4 34C4 18 14 16 24 16S44 18 44 34Q34 44 24 42Q14 44 4 34Z', LEAF)}{C(13, 16, 6, CREAM)}{C(35, 16, 6, CREAM)}{dot(13, 16, 2.5)}{dot(35, 16, 2.5)}{P('M12 31Q24 38 36 31', 'none')}{dot(14, 26)}{dot(34, 27)}</>,
  // Đấu súng
  ban: gun(),
  ne_dan: <>{P('M4 30Q2 20 12 21Q14 11 25 15Q36 10 38 21Q47 22 44 32Q40 40 30 36Q22 44 14 37Q5 39 4 30Z', CREAM)}{P('M14 28H26M20 33H34', 'none', 2)}{C(38, 10, 4, GREY)}{P('M32 14L26 18M30 7L24 9', 'none', 2)}</>,
  ruou: <>{bottle(LEAF, CREAM)}{P('M21 30L27 30', 'none', 3)}</>,
  quan: <>{mug(3, 12)}{mug(27, 16)}</>,
  sungmay: <>{[12, 19, 26].map((y) => <g key={y}>{R(20, y - 3, 26, 6, GREY)}</g>)}{C(17, 19, 11, WOOD)}{C(17, 19, 3, INK, 0)}{P('M17 30L8 45M17 30L27 45', 'none', 3.5)}</>,
  phuckich: <>{P('M10 4C30 12 30 36 10 44', 'none', 4)}{P('M10 4V44', 'none', 1.4)}{P('M4 24H38', 'none', 3)}{P('M35 17L46 24L35 31Z', GREY)}{P('M4 24L2 18H9L12 24L9 30H2Z', RED, 1.6)}</>,
  thachdau: <>{P('M6 6L12 8L34 32L30 36L8 12Z', GREY)}{P('M42 6L36 8L14 32L18 36L40 12Z', GREY)}{P('M26 36L38 26M22 36L10 26', 'none', 4)}{P('M33 33L42 43M15 33L6 43', 'none', 5)}</>,
  xengua: <>{C(24, 24, 20, WOOD)}{C(24, 24, 14, CREAM)}{P('M24 10V38M10 24H38M14 14L34 34M34 14L14 34', 'none', 2.6)}{C(24, 24, 4.5, GOLD)}</>,
  khobac: <>{P('M16 14L12 5Q24 10 36 5L32 14Q46 26 42 38Q38 46 24 45T6 38Q2 26 16 14Z', '#d8b56a')}{P('M16 14H32', 'none', 4)}{C(24, 30, 8, GOLD)}{R(21, 27, 6, 6, CREAM, 0)}</>,
  chophien: <>{R(8, 24, 32, 20, WOOD, 0)}{P('M3 16L10 5H38L45 16Z', RED)}{[0, 1, 2, 3, 4, 5].map((i) => <g key={i}>{P(`M${3 + i * 7} 16h7a3.5 3.5 0 0 1-7 0z`, i % 2 ? CREAM : RED, 1.6)}</g>)}{C(16, 32, 4, GOLD)}{C(25, 32, 4, LEAF)}{C(34, 32, 4, CREAM)}</>,
  moctui: <>{R(6, 22, 36, 22, BLUE, 4)}<path d="M10 27H38" stroke={CREAM} strokeDasharray="4 3" />{P('M28 4L40 12L28 30Q22 34 20 28L24 24L18 22Q16 17 22 17Z', SKIN)}</>,
  phada: <>{R(8, 10, 24, 34, CREAM, 3)}{P('M14 18L26 36M26 18L14 36', 'none', 4)}{P('M32 8L46 22M46 8L32 22', 'none', 7)}<path d="M32 8L46 22M46 8L32 22" stroke={RED} strokeWidth="3" /></>,
  lienthanh: <>{gun()}{P('M36 22L26 36H33L28 47L44 30H36L41 22Z', GOLD, 2)}</>,
  sung2: gun(2), sung3: gun(3), sung4: gun(4), sung5: gun(5),
  thung: <>{P('M12 5H36Q46 24 36 44H12Q2 24 12 5Z', WOOD)}{P('M9 13H39M9 36H39', 'none', 4)}{P('M19 14Q16 24 19 35M29 14Q32 24 29 35', 'none', 1.6)}</>,
  ongngam: <>{P('M4 32L12 42L24 30L16 20Z', WOOD)}{P('M16 20L24 30L36 20L28 10Z', GOLD)}{P('M28 10L36 20L45 12L37 3Z', GREY)}{P('M16 20L24 30', 'none', 4)}</>,
  nguahoang: <>{P('M10 45C10 32 14 26 20 22C12 26 8 30 4 24C2 18 10 14 16 10L17 2L23 8L28 4L29 11C42 16 45 30 42 45Z', WOOD)}{P('M29 11C38 22 34 34 36 45C28 34 34 22 25 12Z', INK)}{dot(18, 16, 2.2)}{dot(8, 21)}</>,
  traigiam: <>{R(6, 6, 36, 36, '#5b5560', 3)}{[14, 24, 34].map((x) => <g key={x}>{P(`M${x} 6V42`, 'none', 3.5)}</g>)}{P('M6 16H42', 'none', 3.5)}{C(24, 30, 6, GOLD)}{dot(24, 30, 2)}</>,
  thuocno: <>{[9, 19, 29].map((x) => <g key={x}>{R(x, 16, 10, 28, RED, 3)}</g>)}{R(7, 27, 34, 6, CREAM, 1)}{P('M24 16Q22 4 34 8', 'none')}{P('M37 2L38 7L43 8L38 11L39 16L34 12L30 14L32 9L29 5L34 6Z', GOLD, 1.5)}</>,
  // Mâm cơm
  com: bowl(BLUE, <>{P('M8 24C8 4 40 4 40 24Z', '#fffaf0')}{P('M18 14l2 2M28 12l2-2M24 19l3 1', 'none', 1.6)}</>),
  canh: bowl(TEAL, <>{P('M14 10q-4 5 0 9M24 5q-4 6 0 12M34 10q-4 5 0 9', 'none')}<ellipse cx="24" cy="24" rx="19" ry="4" fill={GOLD} stroke={INK} strokeWidth="2" />{dot(18, 24, 2, LEAF)}{dot(29, 23, 2, RED)}</>),
  man: <>{C(24, 27, 20, CREAM)}{P('M10 30Q10 14 24 15L34 8Q37 4 41 7Q45 10 41 13L35 18Q40 34 24 38Q12 40 10 30Z', '#9c4a27')}{P('M17 24l6-3M19 31l9-4', 'none', 1.8)}{C(33, 36, 4, LEAF)}</>,
  rau: <>{C(24, 29, 18, CREAM)}{P('M14 34C2 22 16 16 22 28C20 8 36 8 30 26C40 14 46 28 34 34Q24 44 14 34Z', LEAF)}{P('M24 40L22 26M26 38L32 26M20 38L14 28', 'none', 1.6)}</>,
  mam: <>{bottle(GOLD, CREAM)}{P('M17 30q5-4 11 0q-6 4-11 0zM28 30l3-3v6z', TEAL, 1.2)}</>,
  che: <>{P('M10 10H38L33 44H15Z', '#e8f4f6')}{P('M12 22H36L33 44H15Z', PLUM, 1.6)}{P('M13 30H35', 'none', 1.6)}{dot(19, 37, 3, GOLD)}{dot(28, 36, 3, CREAM)}{dot(24, 18, 3, LEAF)}{P('M28 18L38 2', 'none', 3)}</>,
  // Vai ma sói
  wolf: wolf('#5b5560', GOLD),
  alpha: wolf(INK, RED, P('M15 12L18 3L24 9L30 3L33 12Z', GOLD, 1.8)),
  bigbad: wolf(WOOD, GOLD, P('M14 35L24 47L34 35L30 37L27 35L24 39L21 35L18 37Z', CREAM, 1.6)),
  whitewolf: wolf('#eeeef4', RED),
  villager: face(24, 24, 1, WOOD, nonLa),
  seer: <>{P('M2 24Q24 2 46 24Q24 46 2 24Z', CREAM)}{C(24, 24, 9, BLUE)}{dot(24, 24, 4)}{P('M24 4V1M10 9L8 5M38 9L40 5', 'none')}</>,
  guard: <>{P('M24 3L43 10C43 30 34 40 24 46C14 40 5 30 5 10Z', BLUE)}{P('M24 10L36 15C35 28 31 34 24 39C17 34 13 28 12 15Z', CREAM, 1.8)}{P('M24 18V31M18 24H30', 'none', 4)}</>,
  witch: <>{bottle(PLUM, CREAM)}{C(20, 40, 2, CREAM, 0)}{dot(24, 30, 3.5)}{P('M38 6q6 6 0 10M10 6q-6 6 0 10', 'none')}</>,
  hunter: face(24, 24, 1, LEAF, hat(LEAF, GOLD), <>{P('M20 28Q24 30 28 28', 'none', 1.6)}{P('M38 4L40 44', 'none', 3)}</>),
  cupid: <>{P('M24 42C8 30 4 24 4 16C4 4 20 4 24 14C28 4 44 4 44 16C44 24 40 30 24 42Z', RED)}{P('M4 38L42 8', 'none', 3)}{P('M36 6H45V15Z', GOLD)}</>,
  littlegirl: face(24, 24, 1, RED, <>{hair(INK)}{C(9, 16, 5, INK)}{C(39, 16, 5, INK)}</>, P('M13 25h8v9h-8zM27 25h8v9h-8z', SKIN, 1.6)),
  elder: face(24, 24, 1, PLUM, P('M13 16C16 6 32 6 35 16Q24 11 13 16Z', CREAM), beard('#fffaf0')),
  idiot: face(24, 24, 1, GOLD, <>{P('M13 16Q4 14 5 5Q16 4 20 13Q22 2 30 3Q30 8 28 13Q36 4 44 8Q42 17 35 16Z', RED)}{C(5, 5, 3, GOLD)}{C(30, 3, 3, GOLD)}{C(44, 8, 3, GOLD)}</>, P('M19 27Q24 34 29 27Z', RED, 1.6)),
  scapegoat: <>{P('M14 16C2 12 2 2 12 4C12 10 16 12 20 14M34 16C46 12 46 2 36 4C36 10 32 12 28 14', CREAM)}{P('M14 14H34L30 36Q24 44 18 36Z', '#d9cdb0')}{P('M14 18L4 24L15 24M34 18L44 24L33 24', '#d9cdb0')}{dot(19, 23)}{dot(29, 23)}{P('M21 34H27M24 40V47', 'none')}</>,
  raven: <>{P('M6 40L18 28C14 14 26 4 34 10L46 14L36 18C40 34 28 40 18 36Z', INK)}{dot(32, 13, 2.2, GOLD)}{P('M22 20q8 2 6 12', 'none', 1.4)}{P('M4 44H44M24 37V44M31 34V44', 'none')}</>,
  fox: <>{P('M5 4L18 14H30L43 4L42 24L24 45L6 24Z', '#d9772f')}{P('M6 24L19 28L24 45L29 28L42 24L32 40L24 45L16 40Z', CREAM, 1.6)}{P('M13 21l8 4M35 21l-8 4', 'none', 3)}{dot(24, 40, 2.6)}</>,
  bear: <>{C(11, 12, 7, WOOD)}{C(37, 12, 7, WOOD)}{C(24, 26, 18, WOOD)}<ellipse cx="24" cy="33" rx="9" ry="7" fill={SKIN} stroke={INK} strokeWidth="2" />{dot(17, 22)}{dot(31, 22)}{dot(24, 30, 2.8)}{P('M20 36Q24 39 28 36', 'none', 1.6)}</>,
  knight: <>{P('M24 2L29 9V30H19V9Z', '#b9a08a')}{P('M11 30H37V36H11Z', WOOD)}{R(21, 36, 6, 8, INK)}{C(24, 45, 3, GOLD)}{dot(22, 14, 2, '#9c4a27')}{dot(26, 24, 2.4, '#9c4a27')}</>,
  sisters: <>{face(15, 26, .82, RED, hair(INK))}{face(33, 26, .82, BLUE, hair(WOOD))}</>,
  brothers: <>{face(11, 22, .66, LEAF, nonLa)}{face(37, 22, .66, BLUE, nonLa)}{face(24, 32, .74, WOOD, nonLa)}</>,
  wildchild: face(24, 24, 1, LEAF, <>{P('M11 24L9 8L18 13L24 4L29 13L39 8L37 24C33 15 15 15 11 24Z', WOOD)}{P('M30 10Q38 0 44 4Q40 14 30 10Z', LEAF, 1.6)}</>),
  halfwolf: <>{face(24, 24, 1, WOOD, hair(INK))}{P('M24 2L34 12L42 6L40 26L32 36L24 40Z', '#5b5560')}{P('M28 21L36 18L33 24Z', GOLD, 1.2)}</>,
  thief: face(24, 24, 1, INK, hat('#5b5560', RED), <>{P('M13 18H35V26H27L24 23L21 26H13Z', INK)}{dot(19, 22, 1.8, CREAM)}{dot(29, 22, 1.8, CREAM)}{P('M20 29Q25 31 29 27', 'none', 1.6)}</>),
  piper: <>{P('M4 38L36 8L42 14L10 44Z', WOOD)}{[[17, 31], [23, 25], [29, 20]].map(([x, y]) => <g key={x}>{dot(x!, y!, 2)}</g>)}{P('M10 14q6-8 12-2M10 14a3 3 0 1 0 .1 0M22 12V4', 'none')}{C(38, 36, 3.5, INK)}{P('M41.5 36V24L46 28', 'none')}</>,
  angel: <>{face(24, 27, .9, CREAM, hair(GOLD))}{P('M10 30C-2 24 2 14 6 18C6 10 16 16 14 28ZM38 30C50 24 46 14 42 18C42 10 32 16 34 28Z', '#fffaf0')}<ellipse cx="24" cy="6" rx="10" ry="3.5" fill="none" stroke={GOLD} strokeWidth="3" /></>,
  // Loại công trình của kỳ quan
  tho: <>{[[12, 34], [28, 34], [20, 22]].map(([x, y]) => <g key={`${x}`}>{C(x!, y!, 9, WOOD)}{C(x!, y!, 4, CREAM, 1.6)}</g>)}{P('M32 4L46 16L40 22L34 16L18 32', 'none', 3)}{P('M30 6Q42 0 46 16Z', GREY)}</>,
  tinh: <>{P('M8 4V44M40 4V44M8 8H40M8 40H40', 'none', 3.5)}{[15, 21, 27, 33].map((x) => <g key={x}>{P(`M${x} 9V39`, 'none', 1.2)}</g>)}{R(10, 24, 28, 10, RED, 0)}{P('M10 29H38', 'none', 1.4)}</>,
  dan: roofed(CREAM, RED, 2),
  buon: <>{C(18, 28, 14, GOLD)}{R(14, 24, 8, 8, CREAM, 0)}{C(31, 19, 14, GOLD)}{R(27, 15, 8, 8, CREAM, 0)}</>,
  hoc: <>{R(9, 8, 30, 32, CREAM, 1)}{P('M15 16H33M15 24H33M15 32H27', 'none', 1.8)}{R(5, 4, 38, 7, RED, 3.5)}{R(5, 37, 38, 7, RED, 3.5)}</>,
  hoi: <>{P('M10 2V46', 'none', 3)}{P('M10 5H42L36 17L42 29H10Z', PLUM)}{P('M24 10L27 16L33 17L28 21L30 27L24 24L18 27L20 21L15 17L21 16Z', GOLD, 1.4)}</>,
  // Bảy kỳ quan
  thapcham: roofed('#c8603a', '#9c4a27', 3),
  hoangthanh: <>{R(5, 22, 38, 22, RED, 0)}{P('M5 22V16H12V20H19V16H29V20H36V16H43V22', RED)}{P('M18 44V34a6 6 0 0 1 12 0V44Z', INK)}{P('M12 15Q24 0 36 15Z', GOLD)}</>,
  motcot: <>{R(21, 27, 6, 18, GREY, 0)}{R(13, 17, 22, 12, WOOD, 0)}{P('M6 18Q24 2 42 18Z', RED)}{P('M4 45Q14 40 24 45T44 45', 'none')}</>,
  coloa: shell,
  vanmieu: <>{C(24, 27, 15, LEAF)}{P('M24 14L33 21L30 32H18L15 21Z', CREAM, 1.6)}{C(24, 8, 6, LEAF)}{dot(22, 7)}{dot(26, 7)}{[[10, 18], [38, 18], [11, 39], [37, 39]].map(([x, y]) => <g key={`${x}${y}`}>{C(x!, y!, 4, LEAF)}</g>)}</>,
  phoHoi: <>{P('M24 2V8', 'none')}<ellipse cx="24" cy="23" rx="17" ry="15" fill={RED} stroke={INK} strokeWidth="2.4" />{P('M24 8C14 16 14 30 24 38C34 30 34 16 24 8', 'none', 1.6)}{R(18, 6, 12, 4, GOLD)}{R(18, 36, 12, 4, GOLD)}{P('M21 40V47M27 40V47', 'none')}</>,
  thaprua: roofed(CREAM, TEAL, 3),
  // Đá quý, khách quý, lá úp
  gem: <>{P('M13 8H35L45 20L24 44L3 20Z', 'currentColor')}<path d="M13 8L17 20L24 8L31 20L35 8M3 20H45M17 20L24 44L31 20" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="1.6" /></>,
  crown: <>{P('M5 38L3 12L15 24L24 6L33 24L45 12L43 38Z', GOLD)}{R(5, 36, 38, 8, RED)}{C(24, 6, 3.5, RED)}{C(3, 12, 3, RED)}{C(45, 12, 3, RED)}</>,
  back: <>{C(24, 24, 18, CREAM)}{P('M24 8L30 18L40 24L30 30L24 40L18 30L8 24L18 18Z', RED, 1.8)}{C(24, 24, 4, GOLD)}</>,
  // Binh chủng của Giữ ải
  giao: <>{P('M10 44L34 14', 'none', 4)}{P('M30 10L44 3L39 18L34 19Z', GREY)}{P('M29 19q-8-2-6 8q4-4 9-3Z', RED, 1.6)}</>,
  kiem: <>{P('M36 4L44 4V12L20 36L12 28Z', GREY)}{P('M8 24L24 40', 'none', 5)}{P('M15 33L5 43', 'none', 6)}</>,
  cung: <>{P('M12 4C38 10 38 38 12 44', 'none', 5)}{P('M12 4V44M4 24H40', 'none', 2)}{P('M38 19L47 24L38 29Z', GREY)}</>,
  khien: <>{C(24, 24, 20, WOOD)}{C(24, 24, 13, RED)}{C(24, 24, 5, GOLD)}{[[24, 7], [24, 41], [7, 24], [41, 24]].map(([x, y]) => <g key={`${x}${y}`}>{dot(x!, y!, 2)}</g>)}</>,
  co: <>{P('M10 4V46', 'none', 4)}{P('M11 6Q22 0 30 8T44 8L40 28Q32 32 24 26T11 28Z', RED)}{C(26, 16, 5, GOLD)}</>,
  tuong: face(24, 24, 1, RED, <>{P('M11 18C11 2 37 2 37 18Q24 12 11 18Z', GREY)}{P('M24 6Q30 -4 38 2Q30 2 28 8Z', RED, 1.6)}</>),
  // Lá số và lá phép của bài sắc màu
  skip: <>{C(24, 24, 17, 'none', 9)}<circle cx="24" cy="24" r="17" fill="none" stroke={CREAM} strokeWidth="4" />{P('M13 35L35 13', 'none', 9)}<path d="M13 35L35 13" stroke={CREAM} strokeWidth="4" /></>,
  reverse: <>{arrow('M10 30V17H30', 'M28 8L44 17L28 26Z', CREAM)}{arrow('M38 18V31H18', 'M20 22L4 31L20 40Z', CREAM)}</>,
  draw2: <>{R(8, 8, 22, 32, CREAM, 4)}{R(19, 12, 22, 32, '#fffaf0', 4)}<text x="30" y="35" fontSize="19" fontWeight="800" textAnchor="middle" fill={INK}>+2</text></>,
  wild: <>{[[RED, 'M24 24V4A20 20 0 0 1 44 24Z'], [GOLD, 'M24 24H44A20 20 0 0 1 24 44Z'], [LEAF, 'M24 24V44A20 20 0 0 1 4 24Z'], [BLUE, 'M24 24H4A20 20 0 0 1 24 4Z']].map(([c, d]) => <g key={c}>{P(d!, c)}</g>)}</>,
  wild4: <>{[[RED, 3, 12], [GOLD, 13, 6], [LEAF, 23, 12], [BLUE, 15, 19]].map(([c, x, y]) => <g key={c}>{R(x as number, y as number, 18, 26, c as string, 3)}</g>)}<text x="33" y="43" fontSize="17" fontWeight="800" textAnchor="middle" fill={CREAM} stroke={INK} strokeWidth="3" paintOrder="stroke">+4</text></>,
  // Hàng phố chợ
  lua: <>{C(14, 24, 11, PLUM)}{R(14, 13, 26, 22, PLUM, 0)}<ellipse cx="40" cy="24" rx="5" ry="11" fill={CREAM} stroke={INK} strokeWidth="2.4" />{P('M10 33Q4 46 22 42T44 44', 'none', 3)}</>,
  gom: <>{P('M17 6H31L29 12C44 18 42 36 32 44H16C6 36 4 18 19 12Z', TEAL)}{P('M9 24Q24 31 39 24', 'none', 1.8)}{P('M11 32Q24 38 37 32', 'none', 1.8)}</>,
  tra: <>{P('M8 22H34C34 36 30 42 21 42S8 36 8 22Z', CREAM)}{P('M34 25C46 24 44 36 32 35', 'none', 3)}{P('M16 6q-4 5 0 10M26 6q-4 5 0 10', 'none')}{P('M4 45H40', 'none', 3)}</>,
  // Lá phát triển của Đảo khai hoang
  linh: <>{face(24, 24, 1, BLUE, <>{P('M11 18C11 2 37 2 37 18Z', GREY)}{P('M8 18H40', 'none', 3)}</>)}{P('M41 8V46', 'none', 3)}{P('M37 9L41 1L45 9Z', GREY, 1.6)}</>,
  diem: <>{P('M14 3L22 22H30L38 3H28L24 12L20 3Z', RED)}{C(24, 32, 13, GOLD)}{P('M24 24L27 30L33 31L28 35L30 41L24 38L18 41L20 35L15 31L21 30Z', CREAM, 1.4)}</>,
  duong: <>{P('M10 45L18 3M32 45L40 3', 'none', 4)}{[9, 19, 29, 39].map((y) => <g key={y}>{P(`M${9 + (45 - y) / 6} ${y}h22`, 'none', 4)}</g>)}</>,
  mua: <>{[[14, -24], [24, 0], [34, 24]].map(([x, a]) => <g key={x} transform={`rotate(${a} 24 44)`}>{P('M24 44V14', 'none')}{P('M24 3q7 7 0 16q-7-9 0-16Z', GOLD, 1.8)}{P('M24 30q-9-1-9-9q8 1 9 9q1-8 9-9q0 8-9 9', GOLD, 1.6)}</g>)}{R(17, 33, 14, 6, RED)}</>,
  docquyen: <>{R(8, 6, 32, 36, CREAM, 2)}{P('M14 14H34M14 21H34M14 28H24', 'none', 1.8)}{C(32, 34, 8, RED)}{P('M28 40L26 47L32 44L38 47L36 40', RED, 1.6)}</>,
  // Cảnh cho tranh mộng và hàng phố chợ
  moon: <>{P('M30 3C4 8 6 44 36 45C24 36 20 16 30 3Z', GOLD)}{dot(20, 20)}{P('M18 30q4 3 8 0', 'none', 1.6)}</>,
  star: P('M24 2L30 17L46 18L34 29L38 45L24 36L10 45L14 29L2 18L18 17Z', GOLD),
  cloud: P('M10 36C-2 34 4 18 14 22C14 6 34 6 36 20C48 18 50 36 38 36Z', CREAM),
  fish: <>{P('M4 24Q18 4 36 20L46 10V38L36 28Q18 44 4 24Z', TEAL)}{dot(14, 21, 2.4, CREAM)}{P('M22 16q6 8 0 16', 'none')}</>,
  house: <>{R(9, 22, 30, 22, CREAM, 0)}{P('M3 25L24 5L45 25Z', RED)}{R(20, 31, 9, 13, WOOD, 0)}</>,
  boat: <>{P('M24 4V30', 'none', 3)}{P('M26 6L42 26H26Z', CREAM)}{P('M22 10L8 26H22Z', GOLD)}{P('M4 30H44L36 42H12Z', WOOD)}{P('M2 45q6-5 11 0t11 0t11 0t11 0', 'none')}</>,
  key: <>{C(14, 14, 11, GOLD)}{C(14, 14, 4, CREAM)}{P('M21 21L42 42M34 34l6-6M40 40l5-5', 'none', 5)}</>,
  tree: <>{R(20, 28, 8, 17, WOOD, 0)}{C(24, 18, 15, LEAF)}{C(14, 26, 9, LEAF)}{C(34, 26, 9, LEAF)}</>,
  mountain: <>{P('M2 42L18 12L27 28L33 20L46 42Z', TEAL)}{P('M13 22L18 12L23 22L19 20L17 24Z', CREAM, 1.4)}</>,
  ladder: <>{P('M14 3L10 45M34 3L38 45', 'none', 4)}{[10, 19, 28, 37].map((y) => <g key={y}>{P(`M13 ${y}H35`, 'none', 3)}</g>)}</>,
  door: <>{P('M11 45V14Q24 0 37 14V45Z', WOOD)}{P('M24 8V45', 'none', 1.8)}{dot(20, 29, 2.4, GOLD)}{dot(28, 29, 2.4, GOLD)}</>,
  kite: <>{P('M24 2L40 18L24 36L8 18Z', RED)}{P('M24 2V36M8 18H40', 'none', 1.8)}{P('M24 36q-10 4 0 8t-4 4', 'none')}</>,
  // Nội gián: hai vai, hai lá phiếu, hai lá phi vụ
  mattron: <>{P('M8 8Q24 2 40 8Q42 32 24 45Q6 32 8 8Z', CREAM)}{P('M13 18q5-5 9 0M26 18q5-5 9 0', 'none', 2.2)}{P('M16 29q8 8 16 0', 'none', 2.2)}</>,
  matgian: <>{P('M24 5Q16 5 8 8Q6 32 24 45Z', CREAM)}{P('M24 5Q32 5 40 8Q42 32 24 45Z', RED)}{P('M13 18q5-5 9 0', 'none', 2.2)}{P('M27 20L37 15Q37 23 31 23Z', INK, 1.4)}{P('M15 29Q19 34 24 33Q31 33 35 26', 'none', 2.2)}</>,
  thuan: <>{C(24, 24, 20, LEAF)}<path d="M13 25L21 33L36 16" fill="none" stroke={CREAM} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></>,
  chong: <>{C(24, 24, 20, RED)}<path d="M15 15L33 33M33 15L15 33" fill="none" stroke={CREAM} strokeWidth="6" strokeLinecap="round" /></>,
  xongviec: <>{R(5, 10, 38, 28, CREAM, 3)}{P('M5 13L24 27L43 13', 'none', 2.2)}{C(24, 31, 10, LEAF)}<path d="M19 31L23 35L30 27" fill="none" stroke={CREAM} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></>,
  phahoai: <>{P('M2 34Q10 22 18 30', 'none', 5)}{P('M30 24Q38 14 46 22', 'none', 5)}{P('M24 8L27 20L38 18L29 27L37 38L25 32L19 44L19 31L7 28L19 24L14 12L23 20Z', GOLD, 1.8)}</>,
} satisfies Record<string, ReactNode>;

export type GlyphName = keyof typeof G;
export const GLYPHS = Object.keys(G) as GlyphName[];

/** Hình trần để ghép vào một SVG khác (tranh mộng). */
export const art = (n: GlyphName): ReactNode => G[n];

/** Cỡ theo chữ của chỗ đặt nó (1.6em). `color` chỉ dùng cho đá quý. */
export const Glyph = ({ n, color }: { n: GlyphName; color?: string }) => (
  <svg className="glyph" viewBox="-2 -2 52 52" aria-hidden style={{ color }}>{G[n]}</svg>
);

/** Lá J, Q, K: chân dung trong khung, đặt trên mặt bài 48×68. */
export function Court({ rank, red }: { rank: string; red: boolean }) {
  const shirt = red ? RED : BLUE, trim = red ? BLUE : RED;
  const top = rank === 'K' ? P('M12 14L10 1L18 8L24 0L30 8L38 1L36 14Z', GOLD)
    : rank === 'Q' ? <>{hair(WOOD)}{P('M14 11Q24 -4 34 11Q24 7 14 11Z', GOLD)}{dot(24, 6, 2, RED)}</>
      : <>{P('M11 15C10 2 38 2 37 15Z', trim)}{P('M32 7Q40 -4 46 4Q40 4 36 12Z', CREAM, 1.6)}</>;
  return (
    <>
      <rect x="17" y="8" width="27" height="52" rx="2" fill="#f3e2b4" stroke="currentColor" strokeWidth="1.4" />
      <svg x="17.5" y="17" width="26" height="42" viewBox="3 -3 42 52" preserveAspectRatio="xMidYMax meet">
        {face(24, 24, 1, shirt, top, rank === 'K' ? beard(INK) : undefined)}
        {P(rank === 'Q' ? 'M24 38l-4 5l4 5l4-5Z' : 'M18 36L24 46L30 36', GOLD, 1.8)}
      </svg>
    </>
  );
}

/** Chân dung nhân vật Đấu súng, theo thứ tự trong `HEROES`. */
export function Hero({ i }: { i: number }) {
  const shirt = [RED, PLUM, WOOD, TEAL, INK, BLUE, '#fffaf0', '#8d8da0', LEAF, '#4a3b33', GOLD][i] ?? WOOD;
  const tops = [
    hat(WOOD), <>{hair(RED)}{P('M27 8Q38 -2 44 6Q36 6 33 12Z', PLUM, 1.6)}</>, hat(GOLD, WOOD), hair(INK), hat(INK, RED),
    hat(BLUE, CREAM), hair(CREAM), P('M9 30C4 0 44 0 39 30L35 16Q24 8 13 16Z', GREY),
    <>{hat(LEAF)}{P('M32 9Q40 -2 46 2Q42 10 34 12Z', RED, 1.6)}</>, P('M8 20C6 -2 42 -2 40 20Q24 8 8 20Z', INK), nonLa,
  ];
  const under = [
    <>{P('M19 29H29', 'none')}{dot(31, 26, 1)}</>, undefined, beard(WOOD), undefined, beard(INK), P('M17 27Q24 24 31 27', 'none', 3),
    undefined, P('M20 29H28', 'none'), P('M18 25q6 6 12 0', 'none'), beard('#5b5560'), beard('#fffaf0'),
  ][i];
  return <svg className="glyph" viewBox="-2 -2 52 52" aria-hidden>{face(24, 24, 1, shirt, tops[i], under)}</svg>;
}
