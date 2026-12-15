// Chân dung nhân vật và yêu quái, cùng lối mộc bản với hình trên lá. Khung 48×48.
import type { ReactNode } from 'react';
import { Glyph } from '../card-art';

const INK = '#22160f', CREAM = '#f6e9c9', RED = '#c8402f', BLUE = '#35619c', LEAF = '#3c7a4b',
  GOLD = '#e8a92c', PLUM = '#7a4a86', TEAL = '#27737a', WOOD = '#a8683a', GREY = '#9a9aa6';

const P = (d: string, fill = 'none', w = 2.4) => <path d={d} fill={fill} stroke={INK} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />;
const C = (x: number, y: number, r: number, fill: string, w = 2) => <circle cx={x} cy={y} r={r} fill={fill} stroke={w ? INK : 'none'} strokeWidth={w} />;
const eyes = (y: number, gap: number, fill = GOLD) => <>{C(24 - gap, y, 3, fill, 1.6)}{C(24 + gap, y, 3, fill, 1.6)}{C(24 - gap, y, 1, INK, 0)}{C(24 + gap, y, 1, INK, 0)}</>;

const ART: Record<string, ReactNode> = {
  tieu: <>{P('M13 42L31 10', 'none', 5)}{P('M24 6Q40 2 43 20Q33 18 27 21L22 12Z', GREY)}</>,
  phap: <>{P('M13 4H35V44L30 40L24 44L18 40L13 44Z', '#f5d372')}{P('M18 12H30M24 12V34M19 20L29 26M29 20L19 26M19 33H29', 'none', 2.2)}</>,
  dao: <>{C(20, 30, 14, WOOD, 2.4)}{C(20, 30, 4, INK, 0)}{P('M28 22L42 6M38 3L45 10', 'none', 4)}{P('M16 34L40 10', 'none', 1.2)}</>,
  ti: <>{P('M24 44V28M24 28L12 12M24 28L36 12', 'none', 5)}{P('M12 12Q24 26 36 12', 'none', 2)}{C(24, 19, 4, GREY)}</>,
  soi: <Glyph n="wolf" />,
  cao: <Glyph n="fox" />,
  coc: <Glyph n="coc" />,
  cay: <>{P('M14 44L18 28Q4 28 8 16Q8 6 20 8Q28 0 36 8Q46 10 42 22Q40 30 30 28L34 44L26 40L24 45L21 40Z', LEAF)}{eyes(18, 6)}{P('M18 26Q24 22 30 26', 'none', 2)}</>,
  ran: <>{P('M8 44Q10 36 22 36Q32 36 30 30Q10 28 10 16Q12 3 24 3Q36 3 38 16Q38 28 30 32Q42 38 34 44Z', LEAF)}{eyes(14, 6)}{P('M24 22V30L21 34M24 30L27 34', 'none', 2)}</>,
  khi: <>{C(8, 20, 6, WOOD)}{C(40, 20, 6, WOOD)}{C(24, 24, 17, WOOD, 2.4)}{P('M13 22Q18 12 24 20Q30 12 35 22Q38 38 24 39Q10 38 13 22Z', CREAM, 1.8)}{eyes(23, 5)}{P('M18 32Q24 36 30 32', 'none', 2)}</>,
  doi: <>{P('M24 16Q14 2 2 12Q10 14 8 24Q14 20 17 30Q20 26 24 34Q28 26 31 30Q34 20 40 24Q38 14 46 12Q34 2 24 16Z', PLUM)}{eyes(20, 4, RED)}{P('M21 26L22 29L24 26L26 29L27 26', CREAM, 1.2)}</>,
  da: <>{P('M10 44L6 24L14 8L30 4L42 16L40 34L44 44L30 40L20 45Z', GREY)}{P('M14 20L21 22M34 20L27 22', 'none', 3)}{P('M17 33H31M22 4L24 14L19 17', 'none', 2)}</>,
  sau: <>{P('M2 28Q6 14 20 18Q26 8 32 16L46 20V26L20 28L46 32V36L22 42Q4 42 2 28Z', LEAF)}{C(24, 17, 3, GOLD)}{P('M24 28L27 32L30 28L33 32L36 28L39 32L42 28', CREAM, 1.2)}</>,
  ma: <>{P('M10 44V18Q12 4 24 4Q36 4 38 18V44L33 39L28 45L24 39L19 45L15 39Z', CREAM)}{C(18, 19, 3.4, INK, 0)}{C(30, 19, 3.4, INK, 0)}{C(24, 29, 3.4, INK, 0)}</>,
  cua: <>{P('M10 26L4 18M38 26L44 18M12 34L4 40M36 34L44 40', 'none', 3)}{P('M4 18Q0 4 14 6L8 11L15 14Q12 20 4 18ZM44 18Q48 4 34 6L40 11L33 14Q36 20 44 18Z', RED)}{P('M9 30Q9 18 24 18Q39 18 39 30Q37 42 24 42Q11 42 9 30Z', RED)}{eyes(27, 6, CREAM)}{P('M19 36H29', 'none', 2)}</>,
  chan: <>{P('M10 14L3 2L17 10ZM38 14L45 2L31 10Z', CREAM)}{P('M8 24Q8 8 24 8Q40 8 40 24Q42 44 24 45Q6 44 8 24Z', TEAL)}{P('M12 18L22 22M36 18L26 22', 'none', 3)}{eyes(24, 7)}{P('M13 32H35Q32 42 24 42Q16 42 13 32Z', RED, 2)}{P('M15 32L18 38L20 32M28 32L30 38L33 32', CREAM, 1.2)}</>,
  chim: <>{P('M24 14Q12 2 2 6L8 14L4 18L11 23L8 29L18 30Z', WOOD)}{P('M24 14Q36 2 46 6L40 14L44 18L37 23L40 29L30 30Z', WOOD)}{P('M15 24Q14 8 24 8Q34 8 33 24Q34 40 24 45Q14 40 15 24Z', WOOD)}{eyes(19, 5)}{P('M19 25H29Q28 34 24 37Q20 34 19 25Z', GOLD, 2)}</>,
  luong: <>{P('M4 44Q2 30 14 28Q6 8 22 6Q38 2 42 16L46 24L32 24Q40 30 32 34Q24 36 28 44Z', BLUE)}{P('M18 8L14 1L24 6L28 1L30 7', GOLD, 2)}{C(30, 15, 3.4, GOLD)}{P('M32 24L35 29L38 24L41 28L44 24', CREAM, 1.2)}{P('M12 34Q16 38 14 44M20 14Q14 20 18 28', 'none', 2)}</>,
};

export const Pic = ({ n, className = 'glyph' }: { n: string; className?: string }) =>
  <svg className={className} viewBox="0 0 48 48" aria-hidden>{ART[n]}</svg>;

/** Tên hình của bốn nhân vật, theo thứ tự trong HEROES. */
export const HERO_ART = ['tieu', 'phap', 'dao', 'ti'];
