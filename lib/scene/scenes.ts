// Cảnh nền của bàn chơi, mỗi game một cảnh. Vẽ tay bằng SVG, ghép thành `background` CSS nên chơi offline vẫn có.
// Ba lớp: trời (hai màu chuyển), hoạ tiết lặp, rồi dải trên và dải dưới màn hình (rộng 360, lặp ngang).
// Màu nền phải tối để chữ sáng của bàn đọc được (có test); skin chỉ thêm viền, không che cảnh này.

export interface Scene {
  sky: [string, string];
  /** Hoạ tiết lặp: cạnh ô và nội dung SVG. */
  tile?: [number, number, string];
  /** Dải trên, khung 360×90. */
  head?: string;
  /** Dải dưới, khung 360×150, đáy là mép dưới màn hình. */
  foot?: string;
  /** Hình giữa màn, khung 340×440: mặt bàn của game không có bàn cờ. */
  mid?: string;
}

const n = (count: number) => Array.from({ length: count }, (_, i) => i);
const each = (count: number, draw: (i: number) => string) => n(count).map(draw).join('');
const path = (d: string, fill: string, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const line = (d: string, stroke: string, width = 2, extra = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" ${extra}/>`;
const rect = (x: number, y: number, w: number, h: number, fill: string, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const dot = (x: number, y: number, r: number, fill: string, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const tri = (x: number, y: number, w: number, h: number, fill: string) => path(`M${x - w / 2} ${y}L${x} ${y - h}L${x + w / 2} ${y}Z`, fill);

// Hoạ tiết lặp. Toạ độ chạm đúng mép ô thì ghép liền.
const waves = (c: string): Scene['tile'] => [80, 40, line('M0 14Q10 6 20 14T40 14T60 14T80 14', c, 2) + line('M-20 34Q-10 26 0 34T20 34T40 34T60 34T80 34', c, 1.5, 'opacity=".6"')];
const planks = (c: string): Scene['tile'] => [240, 120, line('M0 0H240M0 40H240M0 80H240M60 0V40M180 40V80M110 80V120', c, 2) + line('M20 20h60M130 62h50M30 100h40M170 14h30', c, 1, 'opacity=".5"')];
const felt = (c: string): Scene['tile'] => [24, 24, dot(6, 6, 1.2, c) + dot(18, 18, 1.2, c)];
const diamonds = (c: string): Scene['tile'] => [48, 48, line('M24 4L44 24L24 44L4 24Z', c, 1.5) + dot(24, 24, 2, c)];
const grid = (c: string): Scene['tile'] => [32, 32, line('M0 0H32M0 0V32', c, 1)];
const checks = (c: string): Scene['tile'] => [72, 72, rect(0, 0, 36, 36, c) + rect(36, 36, 36, 36, c)];
const stars = (c: string): Scene['tile'] => [160, 160, [[18, 22, 1.6], [92, 14, 1], [140, 60, 1.8], [52, 78, 1], [112, 118, 1.3], [24, 134, 1], [150, 146, 1]].map(([x, y, r]) => dot(x!, y!, r!, c)).join('')];
const scales = (c: string): Scene['tile'] => [40, 40, line('M0 20a20 20 0 0 0 40 0M-20 40a20 20 0 0 0 40 0M20 40a20 20 0 0 0 40 0M-20 0a20 20 0 0 0 40 0M20 0a20 20 0 0 0 40 0', c, 1.5)];
const leaves = (c: string): Scene['tile'] => [96, 96, path('M12 20q14-12 24 2q-14 12-24-2zM60 66q2-18 20-18q-2 18-20 18zM66 14q10 0 12 10q-10 0-12-10zM20 74q12 2 12 14q-12-2-12-14z', c)];
const bricks = (c: string): Scene['tile'] => [64, 32, line('M0 0H64M0 16H64M16 0V16M48 16V32', c, 1.5)];
const suits = (c: string): Scene['tile'] => [120, 120, path('M24 12c10 10 14 14 8 20c-3 3-6 1-7-1l2 9h-6l2-9c-1 2-4 4-7 1c-6-6-2-10 8-20z', c) + path('M84 72c4-8 16-4 12 6l-12 14l-12-14c-4-10 8-14 12-6z', c) + path('M84 14l10 14l-10 14l-10-14z', c) + dot(24, 76, 6, c) + dot(17, 87, 6, c) + dot(31, 87, 6, c) + path('M22 86h4l3 14h-10z', c)];

/** Mặt bàn bầu viền gỗ cho game bài, giữa là hình chìm của trò đó. */
const board = (rim: string, cloth: string, mark: string) => rect(8, 8, 324, 424, cloth, 'rx="150"') + rect(8, 8, 324, 424, 'none', `rx="150" stroke="${rim}" stroke-width="12"`)
  + rect(24, 24, 292, 392, 'none', 'rx="134" stroke="#f3e6c4" stroke-opacity=".3" stroke-width="2" stroke-dasharray="7 9"') + `<g opacity=".12" transform="translate(170 220)">${mark}</g>`;
const spade = path('M0 -60c30 30 62 46 46 76c-10 18-32 14-40 2l10 38h-32l10-38c-8 12-30 16-40-2c-16-30 16-46 46-76z', '#fff');
const heart = path('M0 52C-70 6-66-44-32-48Q-8-50 0-24Q8-50 32-48C66-44 70 6 0 52Z', '#fff');
const club = dot(0, -30, 27, '#fff') + dot(-30, 14, 27, '#fff') + dot(30, 14, 27, '#fff') + path('M-6 8h12l12 52h-36z', '#fff');
const diamond = path('M0 -62L44 0L0 62L-44 0Z', '#fff');
const coin = dot(0, 0, 58, 'none', 'stroke="#fff" stroke-width="10"') + rect(-18, -18, 36, 36, 'none', 'stroke="#fff" stroke-width="8"');
const sun = dot(0, 0, 30, '#fff') + each(12, (i) => `<path d="M-6 -42h12l-6-28z" fill="#fff" transform="rotate(${i * 30})"/>`);
const burst = path('M0 -70L16 -26L62 -42L36 0L66 36L20 30L12 70L-12 32L-52 52L-36 8L-72 -14L-26 -24L-28 -66Z', '#fff');

// Dải cảnh.
/** Dãy núi / đồi liền mạch: mép trái và phải cùng độ cao. */
const hills = (y: number, h: number, c: string) => path(`M0 150V${y}Q45 ${y - h} 90 ${y}T180 ${y}Q225 ${y - h * 1.4} 270 ${y}T360 ${y}V150Z`, c);
const peaks = (y: number, c: string, snow?: string) => path(`M0 150V${y}L50 ${y - 50}L90 ${y - 14}L150 ${y - 80}L205 ${y - 20}L260 ${y - 60}L320 ${y - 8}L360 ${y}V150Z`, c)
  + (snow ? path(`M134 ${y - 61}L150 ${y - 80}L167 ${y - 61}L156 ${y - 65}L148 ${y - 57}L142 ${y - 66}ZM246 ${y - 46}L260 ${y - 60}L276 ${y - 45}L264 ${y - 48}L256 ${y - 42}Z`, snow) : '');
const water = (y: number, c: string, foam: string) => rect(0, y, 360, 150 - y, c) + line(`M0 ${y + 14}q15-8 30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0`, foam, 2)
  + line(`M0 ${y + 34}q18-7 36 0t36 0t36 0t36 0t36 0t36 0t36 0t36 0t36 0t36 0`, foam, 1.5, 'opacity=".6"');
const pine = (x: number, y: number, s: number, c: string) => tri(x, y, 30 * s, 28 * s, c) + tri(x, y - 14 * s, 24 * s, 24 * s, c) + tri(x, y - 27 * s, 18 * s, 20 * s, c);
const palm = (x: number, y: number, c: string) => line(`M${x} ${y}q4-30-3-52`, c, 5) + path(`M${x - 3} ${y - 52}q-22-14-34 6q18-8 34-6q-16-26 4-30q-8 14-4 30q14-22 32-10q-18-2-32 10q24-6 26 16q-10-14-26-16z`, c);
const bush = (x: number, y: number, r: number, c: string) => dot(x - r, y, r * .8, c) + dot(x, y - r * .5, r, c) + dot(x + r, y, r * .8, c);
const house = (x: number, y: number, w: number, h: number, wall: string, roof: string, light = '#e8b75a') =>
  rect(x, y - h, w, h, wall) + path(`M${x - 6} ${y - h}L${x + w / 2} ${y - h - w * .45}L${x + w + 6} ${y - h}Z`, roof) + rect(x + w * .38, y - h * .65, w * .24, h * .3, light);
/** Mái đình, mái chùa cong hai đầu. */
const pagoda = (x: number, y: number, c: string, tiers = 3) => each(tiers, (i) => {
  const w = 74 - i * 18, top = y - 22 * i;
  return rect(x - w / 4, top - 16, w / 2, 16, c) + path(`M${x - w / 2 - 6} ${top - 14}q10 0 14-10h${w - 16}q4 10 14 10q-18 4-22-2h${-(w - 32)}q-4 6-22 2z`, c);
}) + line(`M${x} ${y - 22 * tiers - 2}v-12`, c, 3);
const lantern = (x: number, y: number, c: string) => line(`M${x} 0V${y}`, '#c9a86a', 1) + `<ellipse cx="${x}" cy="${y + 11}" rx="10" ry="12" fill="${c}"/>` + rect(x - 5, y - 2, 10, 3, '#c9a86a') + rect(x - 5, y + 22, 10, 3, '#c9a86a') + line(`M${x} ${y + 25}v8`, '#c9a86a', 2);
const lanterns = (a: string, b: string) => line('M0 6Q90 22 180 6T360 6', '#c9a86a', 1.5) + [36, 108, 180, 252, 324].map((x, i) => lantern(x, i % 2 ? 24 : 30, i % 2 ? b : a)).join('');
/** Cành lá rủ từ mép trên. */
const vines = (c: string) => each(9, (i) => { const x = 20 + i * 40, h = 24 + ((i * 29) % 40); return line(`M${x} 0q10 ${h / 2} 0 ${h}`, c, 2) + path(`M${x} ${h}q-10 2-9 14q10-2 9-14zM${x + 5} ${h / 2}q12-4 14 8q-12 4-14-8z`, c); });
const valance = (a: string, b: string) => each(10, (i) => path(`M${i * 36} 0h36v26q-18 22-36 0z`, i % 2 ? a : b));
const clouds = (c: string) => [[50, 34], [200, 52], [310, 26]].map(([x, y]) => bush(x!, y!, 14, c) + rect(x! - 24, y!, 48, 11, c, 'rx="5"')).join('');
const moon = (c: string, sky: string) => dot(300, 34, 20, c) + dot(310, 28, 18, sky);
const boat = (x: number, y: number, hull: string, sail?: string) => path(`M${x - 34} ${y}q34 20 68 0l6-8h-80z`, hull) + (sail ? line(`M${x} ${y - 8}V${y - 48}`, hull, 2) + path(`M${x + 2} ${y - 48}q26 12 22 34h-22z`, sail) : path(`M${x - 18} ${y - 8}q18-20 36 0z`, '#b99a62'));
const lotus = (x: number, y: number) => `<ellipse cx="${x}" cy="${y + 6}" rx="20" ry="7" fill="#2f6b4a"/>` + path(`M${x} ${y + 4}q-8-10 0-20q8 10 0 20zM${x} ${y + 4}q-18-2-18-14q14 0 18 14zM${x} ${y + 4}q18-2 18-14q-14 0-18 14z`, '#d9798f');
const chips = (y: number) => [[40, '#a83a3f'], [66, '#2f5f8f'], [296, '#2f7d55'], [320, '#c9962f']].map(([x, c], i) =>
  each(3 + (i % 2) * 2, (k) => `<ellipse cx="${x}" cy="${y - k * 7}" rx="15" ry="6" fill="${c}" stroke="#f3e6c4" stroke-width="1.5" stroke-dasharray="4 5"/>`)).join('');
const card = (x: number, y: number, turn: number, back: string) => `<g transform="rotate(${turn} ${x} ${y})">${rect(x - 20, y - 56, 40, 56, '#efe6cf', 'rx="5"')}${rect(x - 15, y - 51, 30, 46, back, 'rx="3"')}</g>`;
const fanCards = (x: number, back: string) => [-30, -10, 10, 30].map((t) => card(x, 160, t, back)).join('');
/** Mặt bàn gỗ với mép bàn, cho các game bài. */
const rail = (wood: string, edge: string) => path('M0 150V118Q180 96 360 118V150Z', wood) + line('M0 118Q180 96 360 118', edge, 3);
const columns = (c: string, top: string) => rect(0, 138, 360, 12, c) + each(6, (i) => { const x = 14 + i * 64; return rect(x, 82, 16, 56, c) + rect(x - 5, 74, 26, 9, top) + line(`M${x + 5} 86v48M${x + 11} 86v48`, '#0003', 2); });
const jar = (x: number, y: number, s: number, c: string) => path(`M${x - 10 * s} ${y - 40 * s}h${20 * s}l${-3 * s} ${7 * s}q${20 * s} ${12 * s} ${5 * s} ${33 * s}h${-24 * s}q${-15 * s} ${-21 * s} ${5 * s} ${-33 * s}z`, c) + line(`M${x - 14 * s} ${y - 20 * s}q${14 * s} ${6 * s} ${28 * s} 0`, '#e8d6a8', 2);
const gemAt = (x: number, y: number, s: number, c: string) => path(`M${x - s} ${y}L${x - s / 2} ${y - s * .7}H${x + s / 2}L${x + s} ${y}L${x} ${y + s}Z`, c) + line(`M${x - s} ${y}H${x + s}M${x - s / 2} ${y - s * .7}L${x} ${y + s}L${x + s / 2} ${y - s * .7}`, '#fff6', 1);
const skyline = (c: string, light: string) => [[0, 46], [42, 74], [86, 38], [132, 90], [176, 54], [220, 68], [268, 42], [312, 80]].map(([x, h]) =>
  rect(x!, 150 - h!, 40, h!, c) + each(3, (k) => rect(x! + 7 + (k % 2) * 18, 160 - h! + k * 12, 6, 6, light))).join('');

export const SCENES: Record<string, Scene> = {
  // Cờ và bàn cổ điển.
  'ca-ngua': { sky: ['#1f3b34', '#2b4a2c'], tile: leaves('#ffffff0a'), head: clouds('#ffffff14'), foot: hills(110, 36, '#35602f') + hills(132, 24, '#27491f') + each(12, (i) => line(`M${10 + i * 32} 118v26M${10 + i * 32} 126h32M${10 + i * 32} 138h32`, '#a98a55', 4)) },
  'ti-phu': { sky: ['#14304a', '#27453f'], tile: grid('#ffffff0a'), head: clouds('#ffffff12'), foot: skyline('#10222f', '#e8b75a') },
  'co-vua': { sky: ['#1d1f2e', '#332a3d'], tile: checks('#ffffff08'), head: valance('#4a2533', '#3c1f2b'), foot: columns('#6d6780', '#8a849b') },
  'co-tuong': { sky: ['#3a1a18', '#4a2a1a'], tile: diamonds('#e8c98a14'), head: lanterns('#b83b3f', '#c9762f'), foot: hills(124, 30, '#5a3320') + pagoda(56, 140, '#1f0f0b') + pagoda(304, 140, '#1f0f0b', 2) + water(134, '#1f4a55', '#7fb8bd55') },
  caro: { sky: ['#1f2f45', '#26354a'], tile: grid('#9fc3ff1c'), head: line('M20 30l24 24M44 30l-24 24', '#e06a5a66', 6) + line('M318 40m-13 0a13 13 0 1 0 26 0a13 13 0 1 0-26 0', '#7fa8e066', 6), foot: rect(0, 128, 360, 22, '#6b4a2e') + line('M36 126l110-22', '#c9962f', 9) + path('M146 104l16-2l-12 9z', '#e8d6a8') + rect(222, 112, 52, 18, '#d98a94', 'rx="4"') + rect(222, 112, 18, 18, '#e9e3d4', 'rx="4"') },
  'o-an-quan': { sky: ['#4a3524', '#5a4330'], tile: felt('#e8c98a33'), head: vines('#5d7a3a'), foot: rect(0, 120, 360, 30, '#8a6a47') + each(14, (i) => dot(12 + i * 26, 130 + ((i * 7) % 14), 6, i % 3 ? '#b9a48a' : '#8f8578')) + bush(30, 116, 16, '#46692f') + bush(330, 118, 14, '#46692f') },
  'ban-thuyen': { sky: ['#0d2438', '#0f4050'], tile: waves('#8fd0dc26'), head: moon('#e9e3c8', '#0d2438') + clouds('#ffffff10'), foot: water(104, '#0c3444', '#9fd8e055') + path('M30 110h112l-14 18H46zM60 110V96h40v14M78 96V82h10v14', '#2b3a44') + line('M96 100h24', '#2b3a44', 4) + path('M236 122h88l-12 12h-64zM262 122v-10h30v10', '#22303a') },
  'rut-go': { sky: ['#2f2118', '#4a3220'], tile: planks('#00000038'), head: valance('#5a3d26', '#4c321f'), foot: rect(0, 118, 360, 32, '#7a5232') + line('M0 118H360', '#b98a5a', 3) + [[34, 104], [44, 90], [300, 104]].map(([x, y]) => rect(x!, y!, 56, 13, '#c48f4a', 'rx="3"')).join('') },
  'lo-to': { sky: ['#4a1420', '#3a1b34'], tile: diamonds('#ffd76a18'), head: lanterns('#d63a40', '#e8a92c'), foot: valance('#7a2230', '#5e1a26').replace(/M(\d+) 0h36v26q-18 22-36 0z/g, 'M$1 150h36v-30q-18-22-36 0z') + each(6, (i) => dot(30 + i * 60, 132, 11, '#e8d6a8') + dot(30 + i * 60, 132, 6, '#b83b3f')) },
  'lat-gach': { sky: ['#123a52', '#1c4a52'], tile: [64, 64, line('M32 0L64 32L32 64L0 32ZM16 16H48V48H16Z', '#bfe3e01c', 1.5) + dot(32, 32, 5, '#e8b75a22')], head: each(12, (i) => rect(i * 30, 0, 30, 30, ['#2f6f9f', '#c9962f', '#a8453f', '#2f7d6a'][i % 4]!, 'opacity=".55"') + line(`M${i * 30 + 15} 4l11 11l-11 11l-11-11z`, '#f3e6c4', 1.5)), foot: each(12, (i) => rect(i * 30, 120, 30, 30, ['#a8453f', '#2f7d6a', '#2f6f9f', '#c9962f'][i % 4]!, 'opacity=".6"') + dot(i * 30 + 15, 135, 7, '#f3e6c4', 'opacity=".5"')) },

  // Bài: mỗi trò một sòng khác nhau.
  'tien-len': { sky: ['#0f3d2e', '#14503a'], mid: board('#6a4426', '#186046', spade), tile: suits('#ffffff0b'), head: lanterns('#b83b3f', '#b83b3f'), foot: rail('#5a3a22', '#c9962f') + fanCards(52, '#8b1e2d') + chips(140) },
  'bai-cao': { sky: ['#3d2a14', '#54391a'], mid: board('#6e5029', '#4a3418', club), tile: [40, 40, line('M0 20L20 0L40 20L20 40ZM0 0l40 40M40 0L0 40', '#00000030', 1.5)], head: vines('#6a8a3a'), foot: rect(0, 112, 360, 38, '#8f6b3a') + each(18, (i) => line(`M${i * 20} 112v38`, '#6e5029', 2)) + card(52, 140, -12, '#8b1e2d') + card(78, 142, 4, '#8b1e2d') + card(104, 140, 18, '#8b1e2d') + jar(316, 140, 1.2, '#8a3f2a') },
  'xi-lat': { sky: ['#0d3326', '#125038'], mid: board('#7a5a22', '#145a40', spade), tile: felt('#ffffff16'), head: valance('#7a1f2b', '#5e1721'), foot: path('M0 150V126Q180 60 360 126V150Z', '#0b2a1f') + line('M0 126Q180 60 360 126', '#c9962f', 5) + line('M40 140Q180 88 320 140', '#f3e6c455', 2, 'stroke-dasharray="6 8"') + chips(140) },
  phom: { sky: ['#1d3a2a', '#2c4a2c'], mid: board('#5a4a24', '#28543a', club), tile: scales('#ffffff0d'), head: vines('#4f8a4a'), foot: rail('#4a3a1e', '#9fbf6a') + fanCards(308, '#2f6a44') + palm(34, 148, '#1c3a20') },
  'mau-binh': { sky: ['#13294a', '#1c3a62'], mid: board('#4a3624', '#1d4474', diamond), tile: diamonds('#9fc3ff14'), head: valance('#1f4a7a', '#173a62'), foot: rail('#3a2a1c', '#8fb4e0') + [40, 66, 92].map((x, i) => card(x, 144, i * 6 - 6, '#1f4a7a')).join('') + [268, 294, 320].map((x, i) => card(x, 144, i * 6 - 6, '#1f4a7a')).join('') },
  'cat-te': { sky: ['#4a2f10', '#3a3018'], mid: board('#6a4a1e', '#4a3c14', sun), tile: leaves('#ffd76a10'), head: moon('#f3d98a', '#4a2f10'), foot: hills(126, 30, '#4f4a1c') + each(30, (i) => line(`M${6 + i * 12} 150q${(i % 3) - 1} -16 ${((i % 5) - 2) * 3} -28`, '#c9a43a', 2)) + house(276, 128, 44, 28, '#4a2a16', '#1f1208') },
  lieng: { sky: ['#32143c', '#4a1f42'], mid: board('#5a3020', '#4c1e58', heart), tile: suits('#e8c98a0e'), head: valance('#5e2466', '#471a50'), foot: rail('#3a1f14', '#e8c98a') + chips(138) + fanCards(180, '#5e2466') },
  'xi-to': { sky: ['#0a2c33', '#104049'], mid: board('#3a2a1c', '#0f4a54', diamond), tile: diamonds('#8fd0dc14'), head: line('M60 0v24M300 0v24', '#c9a86a', 2) + path('M36 46q24-34 48 0zM276 46q24-34 48 0z', '#c9962f') + dot(60, 48, 8, '#ffe9a8') + dot(300, 48, 8, '#ffe9a8'), foot: rail('#2a1d16', '#c9962f') + chips(142) + card(160, 146, -8, '#27737a') + card(196, 146, 8, '#efe6cf') },
  'sac-mau': { sky: ['#2a1f4a', '#1f2f52'], mid: board('#e8c98a', '#2c2458', burst), tile: [120, 120, rect(14, 12, 18, 18, '#e5575b33', 'rx="4" transform="rotate(20 23 21)"') + dot(84, 34, 9, '#4d8fd633') + tri(36, 98, 22, 20, '#f2c53d33') + line('M76 90q10-12 20 0t20 0', '#4cae6c55', 4)], head: each(12, (i) => tri(i * 30 + 15, 0, 26, -30, ['#e5575b', '#f2c53d', '#4cae6c', '#4d8fd6'][i % 4]!)), foot: ['#e5575b', '#f2c53d', '#4cae6c', '#4d8fd6'].map((c, i) => hills(98 + i * 14, 26, c)).join('') + rect(0, 96, 360, 54, '#0006') },
  'bom-hen-gio': { sky: ['#3a1a12', '#22141a'], mid: board('#e8a92c', '#3a1c1c', burst), tile: [80, 80, line('M10 14l8 8M18 14l-8 8M52 56l8 8M60 56l-8 8', '#ffb05a22', 2) + dot(56, 20, 2, '#ffb05a33') + dot(22, 62, 1.5, '#ffb05a33')], head: each(14, (i) => path(`M${i * 30 - 14} 0h15l14 20h-15z`, '#e8a92c', 'opacity=".7"')), foot: rect(0, 128, 360, 22, '#2a1d16') + [[48, 22], [314, 17]].map(([x, r]) => dot(x!, 128 - r!, r!, '#14101a') + rect(x! - 6, 124 - r! * 2, 12, 8, '#3a3442') + line(`M${x} ${124 - r! * 2}q4-14 18-10`, '#c9a86a', 2) + path(`M${x! + 18} ${108 - r! * 2}l4 8l8 2l-8 4l-2 8l-4-8l-8-2l8-4z`, '#ffcf4a')).join('') },
  'dau-sung': { sky: ['#4a2418', '#6a3f1e'], mid: board('#7a4a22', '#6a3a1c', sun), tile: felt('#ffd9a022'), head: dot(180, 62, 26, '#e8a04a') + clouds('#ffd9a018'), foot: path('M0 150V112h28l8-34h40l8 34h64l10-22h34l10 22h60l8-42h46l8 42h36v38z', '#5a2c18') + rect(0, 132, 360, 18, '#3f2110') + line('M40 134V98M40 116H28v-14M40 108h12V96', '#2f4a24', 8) + line('M322 134v-28M322 122h-10v-10M322 116h10v-12', '#2f4a24', 7) },

  // Game xây dựng và phiêu lưu.
  'tho-ngoc': { sky: ['#141a3a', '#2a1c42'], tile: stars('#cfe0ff55'), head: each(8, (i) => path(`M${i * 45} 0h45l${-12 - (i % 3) * 4} ${20 + ((i * 17) % 30)}l-10-12l-12 8z`, '#2b2450')), foot: peaks(150, '#211a3a') + [[30, 130, 16, '#c8402f'], [62, 138, 11, '#35619c'], [304, 132, 14, '#3c7a4b'], [334, 140, 10, '#e8a92c'], [282, 142, 8, '#dfe9f5']].map(([x, y, s, c]) => gemAt(x as number, y as number, s as number, c as string)).join('') },
  'ghep-dat': { sky: ['#233d24', '#3a4a22'], tile: [96, 96, line('M0 48h96M48 0v96', '#d9c48a18', 6) + bush(22, 22, 6, '#ffffff10') + bush(72, 70, 7, '#ffffff10')], head: clouds('#ffffff16'), foot: hills(112, 30, '#4f6b2a') + hills(134, 22, '#3a5220') + [20, 52, 80].map((x) => pine(x, 134, .8, '#1f3a1c')).join('') + rect(262, 92, 26, 40, '#8a8178') + rect(296, 80, 20, 52, '#9a9188') + each(3, (i) => rect(262 + i * 10, 86, 6, 7, '#8a8178')) + tri(306, 80, 28, 22, '#8a3f2a') },
  'dao-hoang': { sky: ['#0f4a62', '#12697a'], tile: waves('#bff0f02a'), head: clouds('#ffffff20') + line('M120 26q8-8 16 0q8-8 16 0', '#fff8', 2), foot: water(122, '#0d5566', '#d8fbf955') + path('M0 150v-26q50-30 110-6q20 10 36 32zM220 150q30-40 80-34q40 4 60 28v6z', '#c9a86a') + palm(40, 126, '#1f5a32') + palm(72, 132, '#2a6a3a') + pine(300, 126, .9, '#1f4a2c') + pine(328, 132, .7, '#1f4a2c') + boat(180, 122, '#5a3418', '#efe6cf') },
  'song-thanh': { sky: ['#1a2448', '#4a2c3a'], tile: bricks('#e8c98a12'), head: valance('#8a3238', '#2f5080'), foot: hills(130, 18, '#3a2a30') + [0, 232].map((x, i) => rect(x, 104, 128, 46, '#7a6a5a') + each(8, (k) => rect(x + k * 17, 94, 9, 10, '#7a6a5a')) + pagoda(x + 64, 100, i ? '#2f5080' : '#8a3238', 2)).join('') },
  'lap-ban': { sky: ['#1c3450', '#3a4a5a'], tile: stars('#ffffff30'), head: clouds('#ffffff26'), foot: peaks(116, '#3f4a66', '#e9eef5') + peaks(146, '#27453a') + house(34, 144, 40, 22, '#5a3a22', '#2a1a10') + house(286, 146, 34, 20, '#5a3a22', '#2a1a10') + line('M0 134q60-12 120 0t120 0t120 0', '#ffffff18', 14) },
  'ky-quan': { sky: ['#2a2350', '#6a3a2a'], tile: stars('#ffe9b055'), head: moon('#f3d98a', '#2a2350'), foot: path('M0 150L70 66L140 150Z', '#8a6a3a') + path('M70 66L140 150H92Z', '#6a4f2a') + path('M90 150L140 96L190 150Z', '#7a5c32') + columns('#9a8a6a', '#b8a882').replace(/<rect x="14"[^]*?(?=<rect x="206")/, '') + hills(146, 10, '#4a3218') },
  'cho-noi': { sky: ['#0e3f46', '#14575a'], tile: waves('#bfeee01f'), head: hills(46, 20, '#1d4a2c').replace(/V150/g, 'V0').replace('M0 150', 'M0 0') + [24, 120, 252, 336].map((x) => palm(x, 70, '#2f6a3a')).join('') + house(160, 62, 34, 18, '#6a4424', '#3a2010') + line('M164 62v14M190 62v14', '#3a2010', 3), foot: water(96, '#0f4a52', '#cdf3ea55') + boat(66, 118, '#5a3418') + dot(52, 104, 6, '#e8a92c') + dot(64, 102, 6, '#c8402f') + dot(78, 105, 6, '#5a9a3a') + boat(292, 132, '#6a3f1e', '#efe6cf') + lotus(186, 130) + lotus(140, 142) },
  'lang-nghe': { sky: ['#43251a', '#5a3a22'], tile: bricks('#00000030'), head: lanterns('#c9762f', '#2f7d6a'), foot: hills(122, 20, '#4a5a26') + house(10, 140, 60, 36, '#8a5a34', '#4a1f14') + house(292, 140, 54, 32, '#8a5a34', '#4a1f14') + rect(0, 138, 360, 12, '#3a2414') + jar(96, 140, 1.1, '#b0603a') + jar(122, 140, .75, '#8a4a2c') + jar(264, 140, .9, '#2f6a70') },
  'mam-com': { sky: ['#4a2418', '#5a3420'], mid: board('#c08a54', '#6a3c22', coin), tile: [56, 56, line('M0 14h28M28 42h28M14 0v28M42 28v28', '#e8c98a1c', 8)], head: vines('#6a8a3a'), foot: rect(0, 116, 360, 34, '#7a4a28') + line('M0 116H360', '#c08a54', 3) + [[40, '#f3efe4'], [318, '#f3efe4']].map(([x]) => path(`M${Number(x) - 26} 112h52q-4 24-26 24t-26-24z`, '#e9e3d4') + line(`M${Number(x) - 22} 120h44`, '#35619c', 3) + bush(Number(x), 108, 9, '#fffaf0')).join('') + line('M84 140l52-30M94 144l52-30', '#d9a862', 4) },
  'pho-cho': { sky: ['#2a1f3a', '#5a2c24'], tile: felt('#ffd76a22'), head: lanterns('#d63a40', '#e8a92c'), foot: rect(0, 134, 360, 16, '#2a1a14') + [8, 128, 248].map((x, i) => rect(x + 8, 92, 6, 44, '#5a3a22') + rect(x + 90, 92, 6, 44, '#5a3a22') + each(5, (k) => path(`M${x + k * 21} 80h21v12q-10 10-21 0z`, k % 2 ? '#efe6cf' : ['#b83b3f', '#2f7d55', '#35619c'][i]!)) + rect(x + 6, 116, 94, 18, '#7a5232') + each(4, (k) => dot(x + 22 + k * 20, 112, 7, ['#e8a92c', '#8a4a2c', '#5a9a3a', '#c8402f'][(k + i) % 4]!))).join('') },
  'giu-ai': { sky: ['#28304a', '#4a2a2a'], tile: scales('#ffffff0c'), head: each(8, (i) => line(`M${22 + i * 45} 0v34`, '#c9a86a', 2) + path(`M${24 + i * 45} 6h20l-6 9l6 9h-20z`, i % 2 ? '#b83b3f' : '#35619c')), foot: peaks(120, '#3a3a52') + rect(0, 116, 360, 34, '#6a5a4a') + each(15, (i) => rect(i * 24, 106, 13, 11, '#6a5a4a')) + path('M156 150v-20a24 24 0 0 1 48 0v20z', '#1f1712') + pagoda(180, 108, '#2a1a14', 2) },
  'mat-tham': { sky: ['#151a2e', '#2a1f3a'], mid: board('#5a4a6a', '#1c1c34', diamond), tile: [64, 64, line('M8 20h20M36 44h20', '#a8b8ff1a', 6)], head: each(14, (i) => rect(0, 4 + i * 6, 360, 2, '#e8c98a', 'opacity=".06"')), foot: skyline('#0e1020', '#e8c98a') + line('M300 34a20 20 0 1 0 .1 0M314 68l22 24', '#c9a86a', 6) },
  'tru-yeu': { sky: ['#14262a', '#2a1c34'], tile: stars('#c8f7d044'), head: vines('#2f5a44') + moon('#d8f0c8', '#14262a'), foot: peaks(118, '#22303a') + [16, 48, 76, 292, 322, 350].map((x, i) => pine(x, 150, 1.1 + (i % 2) * .3, '#0f241c')).join('') + pagoda(180, 142, '#0c1214') + dot(120, 122, 3, '#b8ffd0') + dot(246, 112, 2.5, '#b8ffd0') + dot(236, 136, 2, '#b8ffd0') },
  'thap-den': { sky: ['#0c1230', '#231a3c'], mid: board('#c9a86a', '#1c1c44', sun), tile: stars('#ffe9a866'), head: lanterns('#e8a92c', '#c9762f'), foot: water(116, '#101c3c', '#ffd76a33') + [[44, 128], [120, 140], [236, 132], [316, 142]].map(([x, y]) => `<ellipse cx="${x}" cy="${y! + 8}" rx="22" ry="5" fill="#ffd76a" opacity=".25"/>` + path(`M${x! - 14} ${y}h28l-5 9h-18z`, '#b83b3f') + path(`M${x} ${y! - 14}q7 9 0 13q-7-4 0-13z`, '#ffcf4a')).join('') },

  // Game nói chuyện và đoán.
  'ma-soi': { sky: ['#10132a', '#1f1f38'], tile: stars('#ffffff55'), head: moon('#f3eccd', '#10132a'), foot: hills(116, 30, '#171a30') + house(34, 134, 40, 26, '#22203a', '#0e0e1c') + house(104, 140, 32, 22, '#22203a', '#0e0e1c') + house(268, 136, 44, 28, '#22203a', '#0e0e1c') + [8, 182, 206, 340].map((x) => pine(x, 150, 1.1, '#0b0d18')).join('') },
  'noi-gian': { sky: ['#1a2230', '#2a2a32'], tile: grid('#8fb4e014'), head: line('M0 20h360', '#c9a86a33', 2) + each(5, (i) => rect(24 + i * 72, 12, 36, 46, '#e9e3d4', `opacity=".16" transform="rotate(${(i % 2 ? 6 : -6)} ${42 + i * 72} 35)"`) + dot(42 + i * 72, 14, 3, '#c8402f')), foot: rect(0, 120, 360, 30, '#3a2c22') + line('M0 120H360', '#7a5c42', 3) + rect(30, 96, 64, 24, '#b99a62', 'rx="3"') + rect(30, 90, 26, 8, '#b99a62') + line('M44 108h36', '#8a3238', 4) + path('M286 120l10-34h26l-8 34z', '#c9962f') + dot(304, 80, 14, '#ffe9a8', 'opacity=".5"') },
  'mat-danh': { sky: ['#14241f', '#1f2a30'], tile: [88, 44, line('M6 12h22M36 12h10M54 12h26M16 32h30M56 32h14', '#b8ffd018', 5)], head: each(9, (i) => dot(20 + i * 40, 22, 3, i % 3 ? '#e8c98a' : '#c8402f', 'opacity=".6"')) + line('M20 22L100 44L180 22L260 46L340 22', '#c8402f55', 1.5), foot: skyline('#0c1614', '#7fe0a8') },
  'tranh-mong': { sky: ['#2a1c52', '#4a2c5e'], tile: stars('#ffd9f766'), head: moon('#f7e6c4', '#2a1c52') + clouds('#d9b8ff2a'), foot: bush(40, 140, 34, '#6a4a86') + bush(118, 150, 40, '#56386e') + bush(214, 146, 32, '#6a4a86') + bush(316, 138, 38, '#56386e') + [[80, 60], [262, 74]].map(([x, y]) => path(`M${x} ${y}q18-22 36 0q-18 14-36 0z`, '#f7e6c4', 'opacity=".5"') + line(`M${x! + 18} ${y! + 8}v30`, '#f7e6c4', 1, 'opacity=".5"')).join('') },
};

const uri = (w: number, h: number, body: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`)}")`;

/** Giá trị `background` CSS của cảnh; game chưa có cảnh thì giữ nền chung. */
export function sceneBackground(slug: string): string | undefined {
  const s = SCENES[slug];
  if (!s) return undefined;
  return [
    s.foot && `${uri(360, 150, s.foot)} center bottom / 360px 150px repeat-x`,
    s.head && `${uri(360, 90, s.head)} center top / 360px 90px repeat-x`,
    s.mid && `${uri(340, 440, s.mid)} center / min(340px, 94vw) min(440px, 58vh) no-repeat`,
    s.tile && `${uri(...s.tile)} center / ${s.tile[0]}px ${s.tile[1]}px`,
    `linear-gradient(${s.sky[0]}, ${s.sky[1]})`,
  ].filter(Boolean).join(', ');
}
