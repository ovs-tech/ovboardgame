// Luật nhà cờ cá ngựa gói vào link: ?luat=<số xí ngầu><onlySix><jump><quick><kickStart>.
import type { Options } from '../ca-ngua/rules.ts';

export const encodeHouse = (o: Options): string =>
  `${o.dice}${[o.onlySix, o.jump, o.quick, o.kickStart].map(Number).join('')}`;

/** Mã đến từ link người khác gửi: sai dạng thì trả null. */
export function decodeHouse(code: string | null): Options | null {
  if (!code || !/^[12][01]{4}$/.test(code)) return null;
  const [dice, onlySix, jump, quick, kickStart] = [...code].map(Number);
  return { dice: dice as 1 | 2, onlySix: !!onlySix, jump: !!jump, quick: !!quick, kickStart: !!kickStart };
}
